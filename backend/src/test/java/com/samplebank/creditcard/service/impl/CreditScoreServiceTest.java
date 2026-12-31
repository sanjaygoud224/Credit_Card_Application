package com.samplebank.creditcard.service.impl;

import java.math.BigDecimal;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import static org.junit.jupiter.api.Assertions.assertEquals;

class CreditScoreServiceTest {
    @ParameterizedTest
    @CsvSource({"49999.99,0,50", "50000,1,150", "200000,0,150", "200000.01,0,500",
                "200001,2,300", "1000,3,300"})
    void appliesRulesInOrder(BigDecimal salary, int cards, int score) {
        assertEquals(score, CreditScoreServiceImpl.calculate(salary, cards));
    }
}
