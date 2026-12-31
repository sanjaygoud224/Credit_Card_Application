package com.samplebank.creditcard.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.time.Instant;

@Entity
@Table(name = "credit_scores")
@Getter
@NoArgsConstructor(access = lombok.AccessLevel.PROTECTED)
public class CreditScore {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", unique = true)
    private Customer customer;
    private int score;
    private String source;
    private Instant updatedAt;

    public CreditScore(Customer customer, int score) {
        this.customer = customer;
        this.score = score;
        this.source = "CALCULATED";
        this.updatedAt = Instant.now();
    }
}
