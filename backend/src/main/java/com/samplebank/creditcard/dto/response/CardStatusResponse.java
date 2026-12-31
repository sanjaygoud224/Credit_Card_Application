package com.samplebank.creditcard.dto.response;

import com.samplebank.creditcard.entity.CardStatus;

public record CardStatusResponse(String cardId, CardStatus status) {}
