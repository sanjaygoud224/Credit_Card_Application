package com.samplebank.creditcard.util;

import java.security.SecureRandom;

public final class CardNumberGenerator {
    private static final SecureRandom RANDOM = new SecureRandom();

    private CardNumberGenerator() {}

    // Synthetic numbers for the demo only.
    public static String generate() {
        StringBuilder digits = new StringBuilder("9");
        int sum = 9;
        for (int i = 1; i < 15; i++) {
            int digit = RANDOM.nextInt(10);
            digits.append(digit);
            if (i % 2 == 0) digit *= 2;
            sum += digit > 9 ? digit - 9 : digit;
        }
        return digits.append((10 - sum % 10) % 10).toString();
    }
}
