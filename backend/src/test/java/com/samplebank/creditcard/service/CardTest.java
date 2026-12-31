package com.samplebank.creditcard.service;

import com.samplebank.creditcard.util.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CardTest {
    @Test
    void protectsGeneratedCredentials() {
        var crypto = new CryptoConverter("test-only-key-for-card-encryption-0000");
        String number = CardNumberGenerator.generate();
        assertTrue(number.matches("[0-9]{16}"));
        assertTrue(PinGenerator.generate().matches("[0-9]{4}"));
        String encrypted = crypto.encrypt(number);
        assertNotEquals(number, encrypted);
        assertNotEquals(encrypted, crypto.encrypt(number));
        assertEquals(number, crypto.decrypt(encrypted));
        assertEquals(crypto.hash(number), crypto.hash(crypto.decrypt(encrypted)));
    }
}
