package com.samplebank.creditcard.util; import java.security.SecureRandom;
public final class PinGenerator {private PinGenerator(){} public static String generate(){return String.format("%04d",new SecureRandom().nextInt(10000));}}
