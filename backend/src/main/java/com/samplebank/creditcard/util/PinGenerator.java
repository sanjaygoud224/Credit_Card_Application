package com.samplebank.creditcard.util;

import java.security.SecureRandom;
import java.util.Locale;

public final class PinGenerator {
    private static final SecureRandom RANDOM = new SecureRandom();

    private PinGenerator() {}

    public static String generate() {
        return String.format(Locale.ROOT, "%04d", RANDOM.nextInt(10000));
    }
}
