package com.samplebank.creditcard.entity;
import jakarta.persistence.*; import lombok.Getter; import lombok.Setter; import java.time.Instant;
@Entity @Table(name="credit_scores") @Getter @Setter
public class CreditScore extends BaseEntity { @OneToOne(optional=false) @JoinColumn(name="customer_id", nullable=false, unique=true) private Customer customer; private int score; private String source; private Instant updatedAt=Instant.now(); }
