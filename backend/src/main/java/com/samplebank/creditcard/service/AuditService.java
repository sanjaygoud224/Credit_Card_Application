package com.samplebank.creditcard.service;

import com.samplebank.creditcard.dto.response.*;
import com.samplebank.creditcard.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import com.samplebank.creditcard.exception.ApiException;
import java.util.Set;
import static org.springframework.http.HttpStatus.BAD_REQUEST;

@Service
@RequiredArgsConstructor
public class AuditService {
    private final AuditLogRepository logs;

    public AuditPage list(String action, int page, int size) {
        if (page < 0 || size < 1 || size > 100 || (action != null &&
                !Set.of("PIN_CHANGED", "PIN_CHANGE_FAILED", "CARD_UNLOCKED").contains(action)))
            throw new ApiException("VALIDATION_FAILED", "VALIDATION_FAILED", BAD_REQUEST);
        var request = PageRequest.of(page, size, Sort.by("createdAt", "id").descending());
        var result = action == null ? logs.findAll(request) : logs.findByAction(action, request);
        var content = result.map(log -> new AuditLogResponse("AUD-" + log.getId(), log.getAction(),
                "USR-" + log.getActorUserId(), log.getTargetId() == null ? null : "CARD-" + log.getTargetId(),
                log.getOutcome(), log.getCreatedAt()));
        return new AuditPage(content.getContent(), page, size, result.getTotalElements(), result.getTotalPages());
    }
}
