package com.samplebank.creditcard.service.impl;

import com.samplebank.creditcard.service.CardService;
import org.springframework.stereotype.Service;

@Service
public class CardServiceStub implements CardService {
    @Override public Object issueCard(Long applicationId, int score) { return null; }
}
