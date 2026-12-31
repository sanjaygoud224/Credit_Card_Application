package com.samplebank.creditcard.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.time.Instant;

@Entity
@Table(name = "cards")
@Getter
@NoArgsConstructor(access = lombok.AccessLevel.PROTECTED)
public class Card {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", unique = true)
    private Application application;
    @Column(nullable = false)
    private String cardNumber;
    @Column(unique = true, nullable = false)
    private String cardNumberHash;
    @Column(nullable = false)
    private String pinHash;
    private String firstPinEncrypted;
    @Enumerated(EnumType.STRING)
    private CardType cardType;
    private int creditLimitUsd;
    @Enumerated(EnumType.STRING)
    private CardStatus status = CardStatus.PIN_CHANGE_REQUIRED;
    private int failedAttempts;
    private Instant issuedAt;

    public Card(Application application, String encryptedNumber, String lookupHash,
                String pinHash, String encryptedPin, CardType type, int limit) {
        this.application = application;
        this.cardNumber = encryptedNumber;
        this.cardNumberHash = lookupHash;
        this.pinHash = pinHash;
        this.firstPinEncrypted = encryptedPin;
        this.cardType = type;
        this.creditLimitUsd = limit;
        this.issuedAt = Instant.now();
    }

    public void clearFirstPin() {
        firstPinEncrypted = null;
    }

    public void recordFailure() {
        if (++failedAttempts >= 3) status = CardStatus.LOCKED;
    }

    public void activate(String hash) {
        pinHash = hash;
        clearFirstPin();
        failedAttempts = 0;
        status = CardStatus.ACTIVE;
    }

    public void unlock() {
        failedAttempts = 0;
        status = CardStatus.PIN_CHANGE_REQUIRED;
    }
}
