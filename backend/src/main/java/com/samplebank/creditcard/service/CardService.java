package com.samplebank.creditcard.service;

import com.samplebank.creditcard.dto.response.*;
import java.util.List;

public interface CardService {
    CardResponse issueCard(Long applicationId, int score);
    List<CardResponse> listMine(Long userId);
    CardResponse getMine(Long userId, Long cardId);
    CredentialsResponse revealOnce(Long userId, Long applicationId);
}
