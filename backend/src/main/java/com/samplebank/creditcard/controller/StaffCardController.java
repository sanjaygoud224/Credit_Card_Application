package com.samplebank.creditcard.controller;

import com.samplebank.creditcard.dto.response.*;
import com.samplebank.creditcard.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import com.samplebank.creditcard.dto.request.UnlockRequest;

@RestController
@RequiredArgsConstructor
public class StaffCardController {
    private final CardService cards;
    private final CardActor actor;

    @PostMapping("/api/v1/staff/cards/CARD-{id}/unlock")
    public CardStatusResponse unlock(@PathVariable Long id, @RequestBody UnlockRequest request) {
        return cards.unlock(actor.require("ROLE_CREDIT_OFFICER", "ROLE_ADMIN"), id, request.reason());
    }
}
