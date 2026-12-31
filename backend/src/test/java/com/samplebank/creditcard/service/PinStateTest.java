package com.samplebank.creditcard.service;

import com.samplebank.creditcard.entity.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PinStateTest {
    @Test
    void lockUnlockAndActivate() {
        Card card = new Card(null, "cipher", "hash", "old", "pin", CardType.VISA, 10000);
        card.recordFailure();
        card.recordFailure();
        assertEquals(CardStatus.PIN_CHANGE_REQUIRED, card.getStatus());
        card.recordFailure();
        assertEquals(CardStatus.LOCKED, card.getStatus());
        card.unlock();
        assertEquals(0, card.getFailedAttempts());
        assertEquals(CardStatus.PIN_CHANGE_REQUIRED, card.getStatus());
        card.activate("new");
        assertEquals(CardStatus.ACTIVE, card.getStatus());
        assertNull(card.getFirstPinEncrypted());
        assertEquals("new", card.getPinHash());
    }
}
