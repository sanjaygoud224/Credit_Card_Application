package com.samplebank.creditcard.service.impl;

import com.samplebank.creditcard.entity.*;
import com.samplebank.creditcard.repository.*;
import com.samplebank.creditcard.dto.response.*;
import com.samplebank.creditcard.service.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.samplebank.creditcard.exception.ApiException;
import static org.springframework.http.HttpStatus.*;
import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class CreditScoreServiceImpl implements CreditScoreService {
    private final EntityManager entities;
    private final CreditScoreRepository scores;

    @Transactional
    public int evaluateScore(Long customerId, BigDecimal salary, int cardCount) {
        Customer customer = entities.find(Customer.class, customerId, LockModeType.PESSIMISTIC_WRITE);
        if (customer == null) throw new ApiException("CUSTOMER_NOT_FOUND", "CUSTOMER_NOT_FOUND", NOT_FOUND);
        return scores.findByCustomer_Id(customerId)
                .orElseGet(() -> scores.save(new CreditScore(customer, calculate(salary, cardCount))))
                .getScore();
    }

    static int calculate(BigDecimal salary, int cardCount) {
        if (salary == null || salary.signum() <= 0 || cardCount < 0)
            throw new ApiException("VALIDATION_FAILED", "VALIDATION_FAILED", BAD_REQUEST);
        if (cardCount >= 2) return 300;
        if (salary.compareTo(BigDecimal.valueOf(200000)) > 0) return 500;
        return salary.compareTo(BigDecimal.valueOf(50000)) >= 0 ? 150 : 50;
    }

    @Transactional(readOnly = true)
    public ScoreResponse get(Long customerId) {
        CreditScore score = scores.findByCustomer_Id(customerId)
                .orElseThrow(() -> new ApiException("SCORE_NOT_FOUND", "SCORE_NOT_FOUND", NOT_FOUND));
        return new ScoreResponse("CUS-" + customerId, score.getScore(), "EXISTING");
    }
}
