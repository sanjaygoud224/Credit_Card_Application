package com.samplebank.creditcard.repository;

import com.samplebank.creditcard.entity.Application;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByCustomerIdOrderBySubmittedAtDesc(Long customerId);
}
