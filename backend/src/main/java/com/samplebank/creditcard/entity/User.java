package com.samplebank.creditcard.entity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
@Entity @Table(name="users") @Getter @Setter
public class User extends BaseEntity { private String firstName;
    private String lastName;
    @Column(unique=true,nullable=false)
    private String email;
    private String passwordHash;
    @Enumerated(EnumType.STRING)
    private Role role=Role.CUSTOMER;
    private boolean enabled=true;
    private int failedLogins;
    private java.time.Instant lockedUntil;
}
