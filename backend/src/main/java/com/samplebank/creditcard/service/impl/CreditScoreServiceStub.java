package com.samplebank.creditcard.service.impl;

import com.samplebank.creditcard.service.CreditScoreService;
import java.math.BigDecimal;
import org.springframework.stereotype.Service;

@Service
public class CreditScoreServiceStub implements CreditScoreService {
    @Override public int evaluateScore(Long customerId, BigDecimal annualSalaryUsd, int existingCardCount) { return 150; }
}
