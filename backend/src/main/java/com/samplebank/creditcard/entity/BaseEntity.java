package com.samplebank.creditcard.entity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
@MappedSuperclass @Getter @Setter
public abstract class BaseEntity {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
}
