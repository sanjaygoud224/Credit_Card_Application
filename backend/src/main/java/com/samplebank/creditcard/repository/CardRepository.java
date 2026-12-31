package com.samplebank.creditcard.repository;

import com.samplebank.creditcard.entity.Card;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CardRepository extends JpaRepository<Card, Long> {
    Optional<Card> findByApplicationId(Long applicationId);
    List<Card> findByApplicationCustomerUserId(Long userId);
}
