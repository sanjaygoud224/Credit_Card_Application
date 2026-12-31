package com.samplebank.creditcard.service;

import com.samplebank.creditcard.dto.request.ApplicationRequest;
import com.samplebank.creditcard.entity.*;
import com.samplebank.creditcard.repository.*;
import com.samplebank.creditcard.exception.ApiException;
import java.time.LocalDate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.http.HttpStatus.*;
import static com.samplebank.creditcard.entity.ApplicationStatus.*;

@Service
@lombok.RequiredArgsConstructor
public class ApplicationService {
    private final CustomerRepository customers;
    private final ApplicationRepository applications;
    private final CreditScoreService scores;
    private final CardService cards;

    @Transactional
    public Application submit(Long userId, ApplicationRequest request) {
        if (request.dateOfBirth().isAfter(LocalDate.now().minusYears(18)))
            throw new ApiException("VALIDATION_FAILED", "Minimum age is 18", BAD_REQUEST);
        Customer customer = customers.findByUserId(userId)
                .orElseThrow(() -> new ApiException("CUSTOMER_NOT_FOUND", "Customer not found", NOT_FOUND));
        if (applications.existsByCustomerIdAndStatusNot(customer.getId(), REJECTED))
            throw new ApiException("DUPLICATE_APPLICATION", "Application already exists", CONFLICT);

        var job = request.employment();
        customer.setDateOfBirth(request.dateOfBirth());
        customer.setMobile(request.mobile());
        customer.setEmploymentType(job.type());
        customer.setEmployerName(job.employerName());
        customer.setAnnualSalaryUsd(job.annualSalaryUsd());
        customer.setExistingCardCount(job.existingCardCount());
        customer.setIdentityType(request.identity().type());
        customer.setIdentityNumber(request.identity().number());

        Application application = new Application();
        application.setCustomer(customer);
        application.setStatus(SCORING);
        applications.saveAndFlush(application);
        int score = scores.evaluateScore(customer.getId(), job.annualSalaryUsd(), job.existingCardCount());
        application.setCreditScore(score);
        if (score >= 150) {
            cards.issueCard(application.getId(), score);
            application.setStatus(APPROVED);
        } else {
            application.setStatus(DOCUMENTS_REQUIRED);
        }
        return application;
    }
}
