package com.samplebank.creditcard.service.impl;

import com.samplebank.creditcard.dto.request.PinChangeRequest;
import com.samplebank.creditcard.util.CryptoConverter;
import com.samplebank.creditcard.entity.*;
import com.samplebank.creditcard.repository.*;
import com.samplebank.creditcard.dto.response.*;
import com.samplebank.creditcard.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.samplebank.creditcard.exception.ApiException;
import static org.springframework.http.HttpStatus.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.http.HttpStatus;

@Service
@RequiredArgsConstructor
public class PinServiceImpl implements PinService {
    private final CardRepository cards;
    private final AuditLogRepository logs;
    private final CryptoConverter crypto;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    private static class PinRejected extends ApiException {
        PinRejected(HttpStatus status, String code) {
            super(code, code, status);
        }
    }

    // Business rejections must commit the attempt counter and audit entry together.
    @Transactional(noRollbackFor = PinRejected.class)
    public PinChangeResponse change(Long userId, PinChangeRequest request) {
        Card card = null;
        try {
            if (request.cardNumber() == null || !request.cardNumber().matches("[0-9]{16}"))
                throw new PinRejected(UNAUTHORIZED, "INVALID_DETAILS");
            card = cards.findByCardNumberHashAndApplication_Customer_User_Id(
                    crypto.hash(request.cardNumber()), userId)
                    .orElseThrow(() -> new PinRejected(UNAUTHORIZED, "INVALID_DETAILS"));
            verify(card, request);
            updatePin(card, request);
        } catch (PinRejected rejected) {
            logs.save(new AuditLog("PIN_CHANGE_FAILED", userId, card == null ? null : card.getId(), "FAILURE"));
            throw rejected;
        }
        logs.save(new AuditLog("PIN_CHANGED", userId, card.getId(), "SUCCESS"));
        return new PinChangeResponse("PIN changed successfully", card.getStatus());
    }

    private void verify(Card card, PinChangeRequest request) {
        if (card.getStatus() == CardStatus.LOCKED) throw new PinRejected(LOCKED, "CARD_LOCKED");
        if (card.getStatus() == CardStatus.ACTIVE) throw new PinRejected(CONFLICT, "PIN_ALREADY_CHANGED");
        String identity = card.getApplication().getCustomer().getIdentityNumber();
        if (!encoder.matches(crypto.hash("pin:" + request.firstTimePin()), card.getPinHash())
                || identity == null || !identity.equals(request.identityNumber())) {
            card.recordFailure();
            if (card.getStatus() == CardStatus.LOCKED) throw new PinRejected(LOCKED, "CARD_LOCKED");
            throw new PinRejected(UNAUTHORIZED, "INVALID_DETAILS");
        }
    }

    private void updatePin(Card card, PinChangeRequest request) {
        String pin = request.newPin();
        if (pin == null || !pin.matches("[0-9]{4}") || !pin.equals(request.confirmPin())
                || pin.equals(request.firstTimePin()))
            throw new PinRejected(BAD_REQUEST, "VALIDATION_FAILED");
        card.activate(encoder.encode(crypto.hash("pin:" + pin)));
    }
}
