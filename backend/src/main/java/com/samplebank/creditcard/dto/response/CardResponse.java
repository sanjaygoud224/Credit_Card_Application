package com.samplebank.creditcard.dto.response;

import com.samplebank.creditcard.entity.*;
import java.time.Instant;

public record CardResponse(String cardId, String applicationId, String maskedCardNumber,
                           CardType cardType, int creditLimitUsd, CardStatus status, Instant issuedAt) {}
