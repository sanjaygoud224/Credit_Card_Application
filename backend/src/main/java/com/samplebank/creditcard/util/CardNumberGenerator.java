package com.samplebank.creditcard.util; import java.security.SecureRandom;
public final class CardNumberGenerator {private CardNumberGenerator(){} public static String generate(){SecureRandom r=new SecureRandom();StringBuilder b=new StringBuilder("411111");while(b.length()<16)b.append(r.nextInt(10));return b.toString();}}
