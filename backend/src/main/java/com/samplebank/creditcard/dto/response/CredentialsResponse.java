package com.samplebank.creditcard.dto.response;

import com.samplebank.creditcard.entity.CardType;

public record CredentialsResponse(String cardId, String cardNumber, String firstTimePin,
                                  CardType cardType, int creditLimitUsd) {
    @Override public String toString() { return "CredentialsResponse[redacted]"; }
}
