package com.samplebank.creditcard.controller;

import com.samplebank.creditcard.entity.*;
import com.samplebank.creditcard.repository.*;
import com.samplebank.creditcard.dto.response.*;
import com.samplebank.creditcard.dto.request.*;
import com.samplebank.creditcard.exception.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import static org.springframework.http.HttpStatus.*;
import com.samplebank.creditcard.service.ApplicationService;
import java.time.*;

@RestController
@RequestMapping("/api/v1")
@lombok.RequiredArgsConstructor
public class ApplicationController {
    private final ApplicationService service;
    private final ApplicationRepository applications;

    record Summary(String applicationId, ApplicationStatus status, Instant submittedAt) {
        Summary(Application a) { this("APP-" + a.getId(), a.getStatus(), a.getSubmittedAt()); }
    }

    @PostMapping("/applications")
    @ResponseStatus(ACCEPTED)
    Summary submit(Authentication auth, @Valid @RequestBody ApplicationRequest request) {
        return new Summary(service.submit(Long.valueOf(auth.getName()), request));
    }

    @GetMapping("/applications")
    PageResponse<Summary> mine(Authentication auth, @RequestParam(defaultValue="0") @Min(0) int page,
            @RequestParam(defaultValue="20") @Min(1) @Max(100) int size) {
        return PageResponse.of(applications.findByCustomerUserId(Long.valueOf(auth.getName()),
                PageResponse.request(page,size)).map(Summary::new));
    }

    private ApiException missing() {
        return new ApiException("APPLICATION_NOT_FOUND","Application not found",NOT_FOUND);
    }

    record Status(String applicationId, ApplicationStatus status, Integer creditScore, String cardId,
                  CardType cardType, Integer creditLimitUsd, String message, Instant submittedAt) {}

    @GetMapping("/applications/APP-{id}")
    Status status(Authentication auth, @PathVariable Long id) {
        var a = applications.findByIdAndCustomerUserId(id,Long.valueOf(auth.getName())).orElseThrow(this::missing);
        Card c = a.getCard();
        return new Status("APP-"+id,a.getStatus(),a.getCreditScore(),c == null ? null : "CARD-"+c.getId(),
                c == null ? null : c.getCardType(), c == null ? null : c.getCreditLimitUsd(),
                c == null ? a.getStatus().name() : "Your card is ready",a.getSubmittedAt());
    }

    record StaffRow(String applicationId,String customerName,ApplicationStatus status,Integer creditScore,Instant submittedAt) {}
    private String name(User u) { return u.getFirstName()+" "+u.getLastName(); }

    @GetMapping("/staff/applications")
    PageResponse<StaffRow> list(@RequestParam(required=false) ApplicationStatus status, @RequestParam(defaultValue="0") @Min(0) int page,
            @RequestParam(defaultValue="20") @Min(1) @Max(100) int size) {
        var request = PageResponse.request(page,size);
        var data = status == null ? applications.findAll(request) : applications.findByStatus(status,request);
        return PageResponse.of(data.map(a -> new StaffRow("APP-"+a.getId(),name(a.getCustomer().getUser()),
                a.getStatus(),a.getCreditScore(),a.getSubmittedAt())));
    }

    record MaskedIdentity(String type,String maskedNumber) {}
    record Detail(String applicationId,String customerId,String customerName,String email,LocalDate dateOfBirth,
                  ApplicationRequest.Employment employment,MaskedIdentity identity,ApplicationStatus status,
                  Integer creditScore,String cardId,Instant submittedAt) {}

    @GetMapping("/staff/applications/APP-{id}")
    Detail detail(@PathVariable Long id) {
        var a = applications.findById(id).orElseThrow(this::missing);
        var c = a.getCustomer();
        var u = c.getUser();
        String number = c.getIdentityNumber();
        return new Detail("APP-"+id,"CUS-"+c.getId(),name(u),u.getEmail(),c.getDateOfBirth(),
                new ApplicationRequest.Employment(c.getEmploymentType(),c.getEmployerName(),
                        c.getAnnualSalaryUsd(),c.getExistingCardCount()),
                new MaskedIdentity(c.getIdentityType(),"******"+number.substring(number.length()-4)),
                a.getStatus(),a.getCreditScore(),a.getCard()==null ? null : "CARD-"+a.getCard().getId(),a.getSubmittedAt());
    }
}
