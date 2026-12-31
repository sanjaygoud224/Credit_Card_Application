package com.samplebank.creditcard.service.impl;

import com.samplebank.creditcard.service.CardService;
import com.samplebank.creditcard.entity.CardStatus;
import com.samplebank.creditcard.entity.CardType;
import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class CardServiceStub implements CardService {
    @Override public Object issueCard(Long applicationId, int score) {
        if (score < 150) return null;
        CardType type = score >= 500 ? CardType.PLATINUM : score >= 300 ? CardType.GOLD : CardType.VISA;
        BigDecimal limit = score >= 500 ? new BigDecimal("40000") : score >= 300 ? new BigDecimal("20000") : new BigDecimal("10000");
        Map<String, Object> card = new LinkedHashMap<>();
        card.put("applicationId", applicationId);
        card.put("cardType", type);
        card.put("creditLimitUsd", limit);
        card.put("status", CardStatus.PIN_CHANGE_REQUIRED);
        return card;
    }
}
