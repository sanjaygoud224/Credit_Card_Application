package com.samplebank.creditcard.service;

import java.math.BigDecimal;
import com.samplebank.creditcard.dto.response.ScoreResponse;

public interface CreditScoreService {
    int evaluateScore(Long customerId, BigDecimal annualSalaryUsd, int existingCardCount);
    ScoreResponse get(Long customerId);
}
