package com.samplebank.creditcard.repository;

import com.samplebank.creditcard.entity.CreditScore;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CreditScoreRepository extends JpaRepository<CreditScore, Long> {
    Optional<CreditScore> findByCustomer_Id(Long customerId);
}
