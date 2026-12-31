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
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;
import com.samplebank.creditcard.util.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CardServiceImpl implements CardService {
    private final CardRepository cards;
    private final EntityManager entities;
    private final CryptoConverter crypto;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public CardResponse issueCard(Long applicationId, int score) {
        if (score < 150) throw new ResponseStatusException(UNPROCESSABLE_ENTITY, "SCORE_NOT_ELIGIBLE");
        Application application = entities.find(Application.class, applicationId, LockModeType.PESSIMISTIC_WRITE);
        if (application == null) throw new ResponseStatusException(NOT_FOUND, "APPLICATION_NOT_FOUND");
        if (cards.existsByApplication_Id(applicationId))
            throw new ResponseStatusException(CONFLICT, "CARD_ALREADY_ISSUED");

        String number = CardNumberGenerator.generate();
        String pin = PinGenerator.generate();
        CardType type = score >= 500 ? CardType.PLATINUM : score >= 300 ? CardType.GOLD : CardType.VISA;
        int limit = switch (type) {
            case PLATINUM -> 40000;
            case GOLD -> 20000;
            case VISA -> 10000;
        };
        Card card = new Card(application, crypto.encrypt(number), crypto.hash(number),
                encoder.encode(crypto.hash("pin:" + pin)), crypto.encrypt(pin), type, limit);
        return response(cards.save(card));
    }

    @Transactional(readOnly = true)
    public List<CardResponse> listMine(Long userId) {
        return cards.findByApplication_Customer_User_Id(userId).stream().map(this::response).toList();
    }

    @Transactional(readOnly = true)
    public CardResponse getMine(Long userId, Long cardId) {
        return response(cards.findByIdAndApplication_Customer_User_Id(cardId, userId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "CARD_NOT_FOUND")));
    }

    public CredentialsResponse revealOnce(Long userId, Long applicationId) {
        Card card = cards.findByApplication_IdAndApplication_Customer_User_Id(applicationId, userId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "CARD_NOT_FOUND"));
        if (card.getFirstPinEncrypted() == null)
            throw new ResponseStatusException(CONFLICT, "CREDENTIALS_ALREADY_VIEWED");
        String pin = crypto.decrypt(card.getFirstPinEncrypted());
        card.clearFirstPin();
        return new CredentialsResponse("CARD-" + card.getId(), crypto.decrypt(card.getCardNumber()),
                pin, card.getCardType(), card.getCreditLimitUsd());
    }

    private CardResponse response(Card card) {
        String number = crypto.decrypt(card.getCardNumber());
        return new CardResponse("CARD-" + card.getId(), "APP-" + card.getApplication().getId(),
                "**** **** **** " + number.substring(12), card.getCardType(), card.getCreditLimitUsd(),
                card.getStatus(), card.getIssuedAt());
    }
}
