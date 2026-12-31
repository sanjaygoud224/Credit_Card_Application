package com.samplebank.creditcard.repository; import com.samplebank.creditcard.entity.AuditLog; import java.util.*; public interface AuditLogRepository { List<AuditLog> findAll(); }
