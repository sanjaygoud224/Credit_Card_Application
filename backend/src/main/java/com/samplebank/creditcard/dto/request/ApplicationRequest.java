package com.samplebank.creditcard.dto.request;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
public record ApplicationRequest(@NotNull LocalDate dateOfBirth, @NotBlank String mobile,
                                 @NotBlank String employmentType, String employerName,
                                 @NotNull @DecimalMin("0.01") BigDecimal annualSalaryUsd,
                                 int existingCardCount, @NotBlank String identityType,
                                 @NotBlank String identityNumber) {}
