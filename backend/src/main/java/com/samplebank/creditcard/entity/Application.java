package com.samplebank.creditcard.entity;
import jakarta.persistence.*; import lombok.Getter; import lombok.Setter; import java.time.Instant;
@Entity @Table(name="applications") @Getter @Setter
public class Application extends BaseEntity { @ManyToOne private Customer customer; @Enumerated(EnumType.STRING) private ApplicationStatus status; private Integer creditScore; private Instant submittedAt=Instant.now(); }
