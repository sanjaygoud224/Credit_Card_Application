package com.samplebank.creditcard.controller;

import com.samplebank.creditcard.dto.response.*;
import com.samplebank.creditcard.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class AuditLogController {
    private final AuditService audit;
    private final CardActor actor;

    @GetMapping("/api/v1/admin/audit-logs")
    public AuditPage list(@RequestParam(required = false) String action,
                          @RequestParam(defaultValue = "0") int page,
                          @RequestParam(defaultValue = "20") int size) {
        actor.require("ROLE_ADMIN");
        return audit.list(action, page, size);
    }
}
