package com.samplebank.creditcard.util;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.security.crypto.encrypt.Encryptors;
import org.springframework.security.crypto.encrypt.TextEncryptor;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.security.GeneralSecurityException;
import java.util.HexFormat;
import static java.nio.charset.StandardCharsets.UTF_8;

@Component
public class CryptoConverter {
    private final TextEncryptor cipher;
    private final SecretKeySpec lookupKey;

    public CryptoConverter(@Value("${app.crypto.key}") String secret) {
        if (secret.isBlank() || secret.length() < 32)
            throw new IllegalArgumentException("Configure a random CRYPTO_KEY of at least 32 characters");
        cipher = Encryptors.delux(secret, "1a719e9fc207a8dd");
        lookupKey = new SecretKeySpec(secret.getBytes(UTF_8), "HmacSHA256");
    }

    public String encrypt(String value) {
        return cipher.encrypt(value);
    }

    public String decrypt(String value) {
        return cipher.decrypt(value);
    }

    public String hash(String value) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(lookupKey);
            return HexFormat.of().formatHex(mac.doFinal(value.getBytes(UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }
}
