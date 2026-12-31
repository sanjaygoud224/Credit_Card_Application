package com.samplebank.creditcard.service.impl;

import com.samplebank.creditcard.service.CreditScoreService;
import java.math.BigDecimal;
import org.springframework.stereotype.Service;

@Service
public class CreditScoreServiceStub implements CreditScoreService {
    @Override public int evaluateScore(Long customerId, BigDecimal annualSalaryUsd, int existingCardCount) {
        if (existingCardCount >= 2) return 300;
        if (annualSalaryUsd == null) return 50;
        if (annualSalaryUsd.compareTo(new BigDecimal("200000")) > 0) return 500;
        return annualSalaryUsd.compareTo(new BigDecimal("50000")) >= 0 ? 150 : 50;
    }
}
