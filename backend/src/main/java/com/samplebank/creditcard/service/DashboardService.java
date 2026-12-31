package com.samplebank.creditcard.service;

import com.samplebank.creditcard.dto.response.DashboardResponse;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.HashMap;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final EntityManager entities;

    @Transactional(readOnly = true)
    public DashboardResponse summary() {
        var counts = new HashMap<String, Long>();
        entities.createQuery("select a.status, count(a) from Application a group by a.status", Object[].class)
                .getResultList().forEach(row -> counts.put(row[0].toString(), (Long) row[1]));
        return new DashboardResponse(counts.values().stream().mapToLong(Long::longValue).sum(),
                counts.getOrDefault("APPROVED", 0L), counts.getOrDefault("DOCUMENTS_REQUIRED", 0L),
                counts.getOrDefault("SUBMITTED", 0L) + counts.getOrDefault("SCORING", 0L),
                counts.getOrDefault("REJECTED", 0L));
    }
}
