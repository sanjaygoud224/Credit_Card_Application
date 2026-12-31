package com.samplebank.creditcard.repository;

import com.samplebank.creditcard.entity.User;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    Optional<User> findByEmailIgnoreCase(String email);
    org.springframework.data.domain.Page<User> findByRole(com.samplebank.creditcard.entity.Role role,
            org.springframework.data.domain.Pageable page);
}
