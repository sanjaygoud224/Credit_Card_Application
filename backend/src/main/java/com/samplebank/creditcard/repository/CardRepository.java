package com.samplebank.creditcard.repository;

import com.samplebank.creditcard.entity.Card;
import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import java.util.List;
import java.util.Optional;

public interface CardRepository extends JpaRepository<Card, Long> {
    boolean existsByApplication_Id(Long applicationId);
    List<Card> findByApplication_Customer_User_Id(Long userId);
    Optional<Card> findByIdAndApplication_Customer_User_Id(Long id, Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Card> findByApplication_IdAndApplication_Customer_User_Id(Long applicationId, Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Card> findByCardNumberHashAndApplication_Customer_User_Id(String hash, Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Card> findLockedById(Long id);
}
