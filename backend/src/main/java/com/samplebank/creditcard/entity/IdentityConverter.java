package com.samplebank.creditcard.entity;

import com.samplebank.creditcard.util.CryptoConverter;
import jakarta.persistence.*;

@Converter
@lombok.RequiredArgsConstructor
public class IdentityConverter implements AttributeConverter<String,String> {
    private final CryptoConverter crypto;

    public String convertToDatabaseColumn(String value) {
        return value == null ? null : crypto.encrypt(value);
    }

    public String convertToEntityAttribute(String value) {
        return value == null ? null : crypto.decrypt(value);
    }
}
