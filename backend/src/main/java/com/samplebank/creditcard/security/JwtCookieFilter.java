package com.samplebank.creditcard.security;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@lombok.RequiredArgsConstructor
public class JwtCookieFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    private final com.samplebank.creditcard.repository.RefreshTokenRepository sessions;
    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String token = null;
        if (request.getCookies() != null) for (Cookie cookie : request.getCookies())
            if ("accessToken".equals(cookie.getName())) token = cookie.getValue();
        if (token != null) try {
            Claims claims = jwtService.parse(token);
            sessions.findById(Long.valueOf(claims.getId()))
                    .filter(s -> !s.isRevoked() && s.getExpiresAt().isAfter(java.time.Instant.now()))
                    .map(s -> s.getUser())
                    .filter(u -> u.isEnabled() && u.getId().toString().equals(claims.getSubject()))
                    .ifPresent(u -> SecurityContextHolder.getContext().setAuthentication(
                            new UsernamePasswordAuthenticationToken(claims.getSubject(), null,
                                    List.of(new SimpleGrantedAuthority("ROLE_" + u.getRole())))));
        } catch (io.jsonwebtoken.JwtException | IllegalArgumentException ignored) {
            SecurityContextHolder.clearContext();
        }
        chain.doFilter(request, response);
    }
}
