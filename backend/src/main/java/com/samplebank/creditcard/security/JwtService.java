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
        key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }
    public String createAccessToken(Long userId, String role, String sessionId) {
        Date now = new Date();
        return Jwts.builder().id(sessionId).subject(String.valueOf(userId)).claim("role", role).issuedAt(now)
                .expiration(new Date(now.getTime() + ACCESS_LIFETIME.toMillis())).signWith(key).compact();
    }
    public Claims parse(String token) { return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload(); }
}
