package com.samplebank.creditcard;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:pinflow;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "app.jwt.secret=test-only-jwt-material-1234567890123456",
        "app.crypto.key=test-only-crypto-material-1234567890123456"})
@AutoConfigureMockMvc
class AccountAndPinIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate db;
    @Autowired ObjectMapper json;
    private Cookie csrf;

    @BeforeEach
    void token() throws Exception {
        csrf = mvc.perform(get("/api/v1/auth/csrf")).andReturn().getResponse().getCookie("XSRF-TOKEN");
    }

    private MockHttpServletRequestBuilder send(String path, String body) {
        return post("/api/v1/" + path).cookie(csrf).header("X-XSRF-TOKEN", csrf.getValue())
                .contentType("application/json").content(body);
    }

    private String register(String name) throws Exception {
        String body = """
                {"firstName":"Test","lastName":"User","email":"%s@example.org",
                 "password":"TestOnly!123","confirmPassword":"TestOnly!123"}
                """.formatted(name);
        mvc.perform(send("auth/register", body)).andExpect(status().isCreated());
        return body;
    }

    private Cookie login(String body) throws Exception {
        return mvc.perform(send("auth/login", body)).andExpect(status().isOk())
                .andReturn().getResponse().getCookie("accessToken");
    }

    @Test
    void fifthFailureLocksAccountEvenForCorrectPassword() throws Exception {
        String account = register("locked");
        mvc.perform(send("auth/register", account)).andExpect(status().isConflict());
        for (int attempt = 1; attempt <= 5; attempt++) {
            mvc.perform(send("auth/login", account.replace("TestOnly!123", "Wrong!123")))
                    .andExpect(status().is(attempt == 5 ? 423 : 401));
        }
        mvc.perform(send("auth/login", account)).andExpect(status().isLocked());
    }

    @Test
    void revealOnceLockUnlockActivateAndAudit() throws Exception {
        Cookie customer = login(register("holder"));
        String staff = register("staff");
        db.update("update users set role='ADMIN' where email='staff@example.org'");
        Cookie admin = login(staff);
        var submission = mvc.perform(send("applications", """
                {"dateOfBirth":"1990-01-01","mobile":"+919000000000",
                 "employment":{"type":"SALARIED","annualSalaryUsd":90000,"existingCardCount":0},
                 "identity":{"type":"PASSPORT","number":"P1234567"}}
                """).cookie(customer)).andExpect(status().isAccepted()).andReturn().getResponse();
        String reveal = "cards/credentials/" + json.readTree(submission.getContentAsString()).get("applicationId").asText();
        var response = mvc.perform(send(reveal, "").cookie(customer)).andExpect(status().isOk())
                .andExpect(header().string("Cache-Control", "no-store")).andReturn().getResponse();
        mvc.perform(send(reveal, "").cookie(customer)).andExpect(status().isConflict());
        var card = json.readTree(response.getContentAsString());
        String first = card.get("firstTimePin").asText();
        String next = first.equals("7391") ? "2846" : "7391";
        String change = """
                {"cardNumber":"%s","firstTimePin":"%s","identityNumber":"P1234567","newPin":"%s","confirmPin":"%s"}
                """.formatted(card.get("cardNumber").asText(), first, next, next);
        for (int attempt = 1; attempt <= 3; attempt++) {
            mvc.perform(send("pin/change", change.replace("P1234567", "X0000000")).cookie(customer))
                    .andExpect(status().is(attempt == 3 ? 423 : 401));
        }
        String unlock = "staff/cards/" + card.get("cardId").asText() + "/unlock";
        String reason = "{\"reason\":\"Test identity checked\"}";
        mvc.perform(send(unlock, reason).cookie(customer)).andExpect(status().isForbidden());
        mvc.perform(send(unlock, reason).cookie(admin)).andExpect(status().isOk());
        mvc.perform(send("pin/change", change).cookie(customer)).andExpect(status().isOk())
                .andExpect(jsonPath("$.cardStatus").value("ACTIVE"));
        mvc.perform(get("/api/v1/admin/audit-logs").cookie(admin)).andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(5));
    }
}
