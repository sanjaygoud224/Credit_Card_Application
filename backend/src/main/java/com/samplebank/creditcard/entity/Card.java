package com.samplebank.creditcard.entity;
import jakarta.persistence.*; import lombok.Getter; import lombok.Setter; import java.math.BigDecimal; import java.time.Instant;
@Entity @Table(name="cards") @Getter @Setter
public class Card extends BaseEntity { @OneToOne private Application application; private String cardNumber; private String cardNumberHash; private String pinHash; private String firstPinEncrypted; @Enumerated(EnumType.STRING) private CardType cardType; private BigDecimal creditLimitUsd; @Enumerated(EnumType.STRING) private CardStatus status; private int failedAttempts; private Instant issuedAt=Instant.now(); private boolean credentialsViewed; }
