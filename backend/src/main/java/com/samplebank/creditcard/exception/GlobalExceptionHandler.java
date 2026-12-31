package com.samplebank.creditcard.exception;

import java.time.Instant;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(ApiException.class)
    ResponseEntity<ErrorResponse> handle(ApiException ex) {
        return ResponseEntity.status(ex.getStatus()).body(new ErrorResponse(Instant.now(), ex.getStatus().value(), ex.getCode(), ex.getMessage(), List.of()));
    }

    public record ErrorResponse(Instant timestamp, int status, String code, String message, List<Object> fieldErrors) {}
}
