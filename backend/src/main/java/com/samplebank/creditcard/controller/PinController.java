package com.samplebank.creditcard.controller;

import com.samplebank.creditcard.dto.response.*;
import com.samplebank.creditcard.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import com.samplebank.creditcard.dto.request.PinChangeRequest;

@RestController
@RequiredArgsConstructor
public class PinController {
    private final PinService pins;
    private final CardActor actor;

    @PostMapping("/api/v1/pin/change")
    public PinChangeResponse change(@RequestBody PinChangeRequest request) {
        return pins.change(actor.require("ROLE_CUSTOMER"), request);
    }
}
