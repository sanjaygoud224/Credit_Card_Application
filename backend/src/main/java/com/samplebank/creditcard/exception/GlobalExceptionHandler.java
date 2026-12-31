package com.samplebank.creditcard.exception;

import java.time.Instant;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(ApiException.class)
    ResponseEntity<ErrorResponse> handle(ApiException ex, jakarta.servlet.http.HttpServletRequest request) {
        return ResponseEntity.status(ex.getStatus()).body(new ErrorResponse(Instant.now(), ex.getStatus().value(), ex.getCode(), ex.getMessage(), request.getRequestURI(), List.of()));
    }

    @ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class)
    ResponseEntity<ErrorResponse> invalid(org.springframework.web.bind.MethodArgumentNotValidException ex,
                                          jakarta.servlet.http.HttpServletRequest request) {
        var errors = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> java.util.Map.of("field", e.getField(), "message", String.valueOf(e.getDefaultMessage())))
                .toList();
        return ResponseEntity.badRequest().body(new ErrorResponse(Instant.now(), 400, "VALIDATION_FAILED",
                "One or more fields are invalid", request.getRequestURI(), errors));
    }

    public record ErrorResponse(Instant timestamp, int status, String code, String message, String path, List<?> fieldErrors) {}
}
