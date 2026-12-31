package com.samplebank.creditcard.controller;

import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import com.samplebank.creditcard.exception.ApiException;
import java.util.Set;
import static org.springframework.http.HttpStatus.*;

@Component
@RequiredArgsConstructor
class CardActor {
    private final EntityManager entities;

    // Adapter for the email principal until the shared CurrentUser contract lands.
    Long require(String... roles) {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated())
            throw new ApiException("UNAUTHENTICATED", "UNAUTHENTICATED", UNAUTHORIZED);
        Set<String> allowed = Set.of(roles);
        if (auth.getAuthorities().stream().noneMatch(a -> allowed.contains(a.getAuthority())))
            throw new ApiException("ACCESS_DENIED", "ACCESS_DENIED", FORBIDDEN);
        return entities.createQuery("select u.id from User u where u.email = :email", Long.class)
                .setParameter("email", auth.getName()).getResultList().stream().findFirst()
                .orElseThrow(() -> new ApiException("UNAUTHENTICATED", "UNAUTHENTICATED", UNAUTHORIZED));
    }
}
