package com.samplebank.creditcard.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.time.Instant;

@Entity
@Table(name = "audit_logs")
@Getter
@NoArgsConstructor(access = lombok.AccessLevel.PROTECTED)
public class AuditLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String action;
    private Long actorUserId;
    private Long targetId;
    private String outcome;
    private Instant createdAt;

    public AuditLog(String action, Long actorUserId, Long targetId, String outcome) {
        this.action = action;
        this.actorUserId = actorUserId;
        this.targetId = targetId;
        this.outcome = outcome;
        this.createdAt = Instant.now();
    }
}
