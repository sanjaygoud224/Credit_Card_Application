package com.samplebank.creditcard.dto.response;

import java.time.Instant;

public record AuditLogResponse(String auditId, String action, String actorUserId, String targetId,
                               String outcome, Instant timestamp) {}
