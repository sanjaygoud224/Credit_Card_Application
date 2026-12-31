package com.samplebank.creditcard.dto.response;

import com.samplebank.creditcard.entity.CardStatus;

public record PinChangeResponse(String message, CardStatus cardStatus) {}
