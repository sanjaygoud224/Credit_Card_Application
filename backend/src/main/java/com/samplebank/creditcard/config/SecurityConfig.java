package com.samplebank.creditcard.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.security.web.csrf.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import com.samplebank.creditcard.security.JwtCookieFilter;

@Configuration
public class SecurityConfig {
    @Bean
    BCryptPasswordEncoder encoder() { return new BCryptPasswordEncoder(); }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, JwtCookieFilter jwt,
            @org.springframework.beans.factory.annotation.Value("${app.cookie.secure:true}") boolean secure) throws Exception {
        var csrf = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrf.setCookieCustomizer(c -> c.secure(secure).sameSite("Lax").path("/"));
        // Materialize the cookie on the initial Swagger GET, before Try it out.
        var handler = new CsrfTokenRequestAttributeHandler();
        handler.setCsrfRequestAttributeName(null);
        return http.cors(Customizer.withDefaults())
                .csrf(c -> c.csrfTokenRepository(csrf).csrfTokenRequestHandler(handler))
                .sessionManagement(s -> s.sessionCreationPolicy(org.springframework.security.config.http.SessionCreationPolicy.STATELESS))
                .exceptionHandling(e -> e.authenticationEntryPoint((req,res,ex) -> res.setStatus(401))
                        .accessDeniedHandler((req,res,ex) -> {
                            res.setStatus(403);
                            res.setContentType("application/json");
                            res.getWriter().write(ex instanceof CsrfException
                                    ? "{\"status\":403,\"code\":\"CSRF_INVALID\",\"message\":\"Refresh the page for a new CSRF token\"}"
                                    : "{\"status\":403,\"code\":\"FORBIDDEN\"}");
                        }))
                .authorizeHttpRequests(a -> a
                        .requestMatchers("/api/v1/auth/csrf","/api/v1/auth/register","/api/v1/auth/login",
                                "/api/v1/auth/refresh","/api/v1/auth/logout","/swagger-ui/**","/v3/api-docs/**").permitAll()
                        .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/v1/staff/**").hasAnyRole("CREDIT_OFFICER","ADMIN")
                        .requestMatchers("/api/v1/applications/**","/api/v1/cards/**","/api/v1/pin/**").hasRole("CUSTOMER")
                        .requestMatchers("/api/v1/auth/me","/api/v1/auth/password").authenticated()
                        .anyRequest().denyAll())
                .addFilterBefore(jwt, org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter.class)
                .build();
    }
}
