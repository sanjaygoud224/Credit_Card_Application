package com.samplebank.creditcard.service;

import java.math.BigDecimal;

public interface CreditScoreService {
    int evaluateScore(Long customerId, BigDecimal annualSalaryUsd, int existingCardCount);
}
