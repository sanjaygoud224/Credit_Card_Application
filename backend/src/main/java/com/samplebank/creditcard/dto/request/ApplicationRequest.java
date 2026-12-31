package com.samplebank.creditcard.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.math.BigDecimal;

public record ApplicationRequest(@NotNull LocalDate dateOfBirth, @NotBlank @Size(max=32) String mobile,
        @Valid @NotNull Employment employment, @Valid @NotNull Identity identity) {
    public record Employment(@NotNull @Pattern(regexp="SALARIED|SELF_EMPLOYED") String type,
            @Size(max=255) String employerName, @NotNull @Positive @Digits(integer=17,fraction=2) BigDecimal annualSalaryUsd,
            @PositiveOrZero int existingCardCount) {}
    public record Identity(@NotNull @Pattern(regexp="PASSPORT|NATIONAL_ID|DRIVING_LICENSE") String type,
            @NotBlank @Size(min=5,max=100) String number) {}
}
