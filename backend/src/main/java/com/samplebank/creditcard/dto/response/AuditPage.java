package com.samplebank.creditcard.dto.response;

import java.util.List;

public record AuditPage(List<AuditLogResponse> content, int page, int size, long totalElements, int totalPages) {}
