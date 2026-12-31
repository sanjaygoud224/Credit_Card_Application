package com.samplebank.creditcard.repository;

import com.samplebank.creditcard.entity.RefreshToken;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    Optional<RefreshToken> findByTokenHashAndRevokedFalse(String tokenHash);
    java.util.List<RefreshToken> findByUserIdAndRevokedFalse(Long userId);
}
