package com.samplebank.creditcard.service;

import com.samplebank.creditcard.repository.AuditLogRepository;
import org.junit.jupiter.api.Test;
import com.samplebank.creditcard.exception.ApiException;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class AuditServiceTest {
    @Test
    void rejectsInvalidFiltersBeforeQuerying() {
        var logs = mock(AuditLogRepository.class);
        var audit = new AuditService(logs);
        assertThrows(ApiException.class, () -> audit.list("UNKNOWN", 0, 20));
        assertThrows(ApiException.class, () -> audit.list(null, -1, 20));
        assertThrows(ApiException.class, () -> audit.list(null, 0, 0));
        verifyNoInteractions(logs);
    }
}
