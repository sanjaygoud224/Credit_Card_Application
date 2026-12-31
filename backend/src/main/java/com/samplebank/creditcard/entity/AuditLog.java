package com.samplebank.creditcard.entity;
import jakarta.persistence.*; import lombok.Getter; import lombok.Setter; import java.time.Instant;
@Entity @Table(name="audit_logs") @Getter @Setter
public class AuditLog extends BaseEntity { private String action; private Long actorUserId; private String targetId; private String outcome; private Instant createdAt=Instant.now(); }
