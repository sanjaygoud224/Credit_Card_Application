package com.samplebank.creditcard;

import jakarta.servlet.http.Cookie;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.test.annotation.DirtiesContext;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(properties={
    "APP_COOKIE_SECURE=false",
    "spring.datasource.url=jdbc:h2:mem:cards;MODE=MySQL;DB_CLOSE_DELAY=-1",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "app.jwt.secret=test-only-jwt-material-1234567890123456",
    "app.crypto.key=test-only-crypto-material-1234567890123456"})
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class ApplicationIntegrationTest {
    @Autowired ObjectMapper mapper;
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;
    private Cookie csrf;
    private static final String AUTH="/api/v1/auth/";
    private static final String APPS="/api/v1/applications";
    private static final String BODY="""
        {"dateOfBirth":"1995-04-12","mobile":"+919000000000",
         "employment":{"type":"SALARIED","annualSalaryUsd":50000,"existingCardCount":0},
         "identity":{"type":"PASSPORT","number":"X1234567"}}
        """;

    private org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder send(String path,String json) {
        return post(path).cookie(csrf).header("X-XSRF-TOKEN",csrf.getValue()).contentType("application/json").content(json);
    }

    private Cookie signup(String name) throws Exception {
        String json="""
            {"firstName":"Test","lastName":"User","email":"%s@example.org",
            "password":"Strong!123","confirmPassword":"Strong!123"}
            """.formatted(name);
        mvc.perform(send(AUTH+"register",json)).andExpect(status().isCreated());
        return mvc.perform(send(AUTH+"login",json)).andExpect(status().isOk())
                .andReturn().getResponse().getCookie("accessToken");
    }

    @Test void preflightUsesConfiguredFrontendOrigin() throws Exception {
        String frontend = "http://localhost:3000";
        mvc.perform(options(APPS).header("Origin", frontend)
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "content-type,x-xsrf-token"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", frontend))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));
        mvc.perform(options(APPS).header("Origin", "https://untrusted.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
        mvc.perform(get(APPS).header("Origin", frontend)).andExpect(status().isUnauthorized());
    }

    @Test void pinLifecycle() throws Exception {
        csrf = mvc.perform(get(AUTH+"csrf")).andReturn().getResponse().getCookie("XSRF-TOKEN");
        Cookie owner = signup("owner");
        Cookie other = signup("other");
        var submitted = mvc.perform(send(APPS, BODY).cookie(owner)).andExpect(status().isAccepted())
                .andReturn().getResponse();
        String appId = mapper.readTree(submitted.getContentAsString()).get("applicationId").asText();
        String reveal = "/api/v1/cards/credentials/" + appId;
        mvc.perform(send(reveal, "").cookie(other)).andExpect(status().isNotFound());
        var response = mvc.perform(send(reveal, "").cookie(owner)).andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store")).andReturn().getResponse();
        var credentials = mapper.readTree(response.getContentAsString());
        mvc.perform(send(reveal, "").cookie(owner)).andExpect(status().isConflict());
        String cardId = credentials.get("cardId").asText();
        String initial = credentials.get("firstTimePin").asText();
        String next = initial.equals("7391") ? "8162" : "7391";
        var request = mapper.createObjectNode().put("cardNumber", credentials.get("cardNumber").asText())
                .put("identityNumber", "X1234567").put("firstTimePin", initial)
                .put("newPin", next).put("confirmPin", initial);
        String change = "/api/v1/pin/change";
        mvc.perform(send(change, request.toString()).cookie(owner)).andExpect(status().isBadRequest());
        request.put("confirmPin", next).put("firstTimePin", next);
        for (int expected : new int[]{401, 401, 423}) {
            mvc.perform(send(change, request.toString()).cookie(owner)).andExpect(status().is(expected));
        }
        request.put("firstTimePin", initial);
        mvc.perform(send(change, request.toString()).cookie(owner)).andExpect(status().is(423));
        String unlock = "/api/v1/staff/cards/" + cardId + "/unlock";
        String reason = "{\"reason\":\"Customer identity confirmed\"}";
        mvc.perform(send(unlock, reason).cookie(owner)).andExpect(status().isForbidden());
        db.update("update users set role='CREDIT_OFFICER' where email='other@example.org'");
        mvc.perform(send(unlock, reason).cookie(other)).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PIN_CHANGE_REQUIRED"));
        mvc.perform(send(change, request.toString()).cookie(owner)).andExpect(status().isOk())
                .andExpect(jsonPath("$.cardStatus").value("ACTIVE"));
        mvc.perform(send(change, request.toString()).cookie(owner)).andExpect(status().isConflict());
        assertEquals(1, db.queryForObject("select count(*) from cards where status='ACTIVE' " +
                "and first_pin_encrypted is null and failed_attempts=0", Integer.class));
        assertEquals(6, db.queryForObject("select count(*) from audit_logs where action='PIN_CHANGE_FAILED'", Integer.class));
        assertEquals(1, db.queryForObject("select count(*) from audit_logs where action='PIN_CHANGED'", Integer.class));
        assertEquals(1, db.queryForObject("select count(*) from audit_logs where action='CARD_UNLOCKED'", Integer.class));
    }

    @Test void swaggerRegistration() throws Exception {
        csrf = mvc.perform(get("/swagger-ui/index.html")).andExpect(status().isOk())
                .andReturn().getResponse().getCookie("XSRF-TOKEN");
        assertNotNull(csrf);
        assertFalse(csrf.getSecure());
        mvc.perform(post(AUTH+"register").cookie(csrf).contentType("application/json").content("{}"))
                .andExpect(status().isForbidden()).andExpect(jsonPath("$.code").value("CSRF_INVALID"));
        mvc.perform(send(AUTH+"register", """
                {"firstName":"Demo","lastName":"User","email":"demo@example.org",
                "password":"lowercase123","confirmPassword":"lowercase123"}
                """)).andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
    }

    @Test void applicationToCard() throws Exception {
        csrf=mvc.perform(get(AUTH+"csrf")).andReturn().getResponse().getCookie("XSRF-TOKEN");
        Cookie first=signup("first");
        mvc.perform(post(APPS).cookie(first).contentType("application/json").content(BODY)).andExpect(status().isForbidden());
        mvc.perform(send(APPS,BODY).cookie(first)).andExpect(status().isAccepted())
                .andExpect(jsonPath("$.status").value("APPROVED"));
        String id="APP-"+db.queryForObject("select id from applications",Long.class);
        assertNotEquals("X1234567",db.queryForObject("select identity_number from customers",String.class));
        mvc.perform(get(APPS+"/"+id).cookie(first)).andExpect(jsonPath("$.cardType").value("VISA"));
        mvc.perform(get("/api/v1/cards").cookie(first)).andExpect(jsonPath("$[0].applicationId").value(id));
        mvc.perform(send(APPS,BODY).cookie(first)).andExpect(status().isConflict());
        Cookie second=signup("second");
        mvc.perform(get(APPS+"/"+id).cookie(second)).andExpect(status().isNotFound());
        mvc.perform(send(APPS,BODY.replace("50000","49999")).cookie(second)).andExpect(status().isAccepted())
                .andExpect(jsonPath("$.status").value("DOCUMENTS_REQUIRED"));
        mvc.perform(get("/api/v1/cards").cookie(second)).andExpect(jsonPath("$").isEmpty());
        mvc.perform(get("/api/v1/staff/applications").cookie(second)).andExpect(status().isForbidden());
        db.update("update users set role='ADMIN' where email='second@example.org'");
        mvc.perform(get("/api/v1/staff/applications/"+id).cookie(second))
                .andExpect(status().isOk()).andExpect(jsonPath("$.identity.maskedNumber").value("******4567"));
        mvc.perform(get("/api/v1/admin/users").cookie(second)).andExpect(jsonPath("$.totalElements").value(2));

        String login = """
                {"email":"first@example.org","password":"Strong!123"}
                """;
        Cookie refresh = mvc.perform(send(AUTH+"login",login)).andReturn().getResponse().getCookie("refreshToken");
        var rotated = mvc.perform(send(AUTH+"refresh","").cookie(refresh)).andExpect(status().isOk())
                .andReturn().getResponse();
        mvc.perform(send(AUTH+"refresh","").cookie(refresh)).andExpect(status().isUnauthorized());
        Cookie access = rotated.getCookie("accessToken");
        mvc.perform(get(AUTH+"me").cookie(access)).andExpect(status().isOk());
        mvc.perform(send(AUTH+"logout","").cookie(rotated.getCookie("refreshToken"))).andExpect(status().isNoContent());
        mvc.perform(get(AUTH+"me").cookie(access)).andExpect(status().isUnauthorized());
        assertEquals(1,db.queryForObject("select count(*) from cards",Integer.class));
    }
}
