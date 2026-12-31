package com.samplebank.creditcard.controller;

import com.samplebank.creditcard.dto.response.*;
import com.samplebank.creditcard.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class DashboardController {
    private final DashboardService dashboard;
    private final CardActor actor;

    @GetMapping("/api/v1/admin/dashboard")
    public DashboardResponse summary() {
        actor.require("ROLE_ADMIN");
        return dashboard.summary();
    }
}
