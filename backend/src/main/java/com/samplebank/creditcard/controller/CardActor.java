package com.samplebank.creditcard.controller;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import com.samplebank.creditcard.exception.ApiException;
import java.util.Set;
import static org.springframework.http.HttpStatus.*;

@Component
class CardActor {
    Long require(String... roles) {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated())
            throw new ApiException("UNAUTHENTICATED", "UNAUTHENTICATED", UNAUTHORIZED);
        Set<String> allowed = Set.of(roles);
        if (auth.getAuthorities().stream().noneMatch(a -> allowed.contains(a.getAuthority())))
            throw new ApiException("ACCESS_DENIED", "ACCESS_DENIED", FORBIDDEN);
        return Long.valueOf(auth.getName());
    }
}
