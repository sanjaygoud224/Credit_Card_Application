package com.samplebank.creditcard.repository;

import com.samplebank.creditcard.entity.Application;
import org.springframework.data.domain.*;
import com.samplebank.creditcard.entity.ApplicationStatus;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    boolean existsByCustomerIdAndStatusNot(Long id, ApplicationStatus status);
    Page<Application> findByCustomerUserId(Long id, Pageable page);
    Page<Application> findByStatus(ApplicationStatus status, Pageable page);
    Optional<Application> findByIdAndCustomerUserId(Long id, Long userId);
}
