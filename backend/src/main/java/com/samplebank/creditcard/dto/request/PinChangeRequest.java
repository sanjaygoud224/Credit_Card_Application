package com.samplebank.creditcard.dto.request;

public record PinChangeRequest(String cardNumber, String firstTimePin, String identityNumber,
                               String newPin, String confirmPin) {
    @Override public String toString() { return "PinChangeRequest[redacted]"; }
}
