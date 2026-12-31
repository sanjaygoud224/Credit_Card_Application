package com.samplebank.creditcard.entity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;
@Entity @Table(name="customers") @Getter @Setter
public class Customer extends BaseEntity {
    @OneToOne(optional=false) @JoinColumn(name="user_id", nullable=false, unique=true)
    private User user;
    private LocalDate dateOfBirth;
    private String mobile;
    private String employmentType;
    private String employerName;
    private BigDecimal annualSalaryUsd;
    private int existingCardCount;
    private String identityType;
    @Convert(converter=IdentityConverter.class) @Column(length=1024)
    private String identityNumber;
}
