package com.samplebank.creditcard.dto.response;
import com.samplebank.creditcard.entity.Role;
public record UserResponse(String userId, String customerId, String firstName, String lastName,
                           String email, Role role, boolean enabled) {}
