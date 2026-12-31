package com.samplebank.creditcard.dto.response;

public record DashboardResponse(long totalApplications, long approved, long documentsRequired,
                                long inProgress, long rejected) {}
