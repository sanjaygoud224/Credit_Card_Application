package com.samplebank.creditcard.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
    private static final Duration ACCESS_LIFETIME = Duration.ofMinutes(15);
    private final SecretKey key;
    public JwtService(@Value("${app.jwt.secret}") String secret) {
        String material = secret.length() >= 32 ? secret : secret + "-credit-card-app-secret-material";
        key = Keys.hmacShaKeyFor(material.getBytes(StandardCharsets.UTF_8));
    }
    public String createAccessToken(Long userId, String role) {
        Date now = new Date();
        return Jwts.builder().subject(String.valueOf(userId)).claim("role", role).issuedAt(now)
                .expiration(new Date(now.getTime() + ACCESS_LIFETIME.toMillis())).signWith(key).compact();
    }
    public Claims parse(String token) { return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload(); }
}
