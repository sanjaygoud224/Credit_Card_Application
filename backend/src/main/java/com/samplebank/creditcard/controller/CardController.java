package com.samplebank.creditcard.controller;

import com.samplebank.creditcard.dto.response.*;
import com.samplebank.creditcard.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import java.util.List;

@RestController
@RequestMapping("/api/v1/cards")
@RequiredArgsConstructor
public class CardController {
    private final CardService cards;
    private final CardActor actor;

    @GetMapping
    public List<CardResponse> listMine() {
        return cards.listMine(actor.require("ROLE_CUSTOMER"));
    }

    @GetMapping("/CARD-{id}")
    public CardResponse getMine(@PathVariable Long id) {
        return cards.getMine(actor.require("ROLE_CUSTOMER"), id);
    }

    @PostMapping("/credentials/APP-{id}")
    public ResponseEntity<CredentialsResponse> reveal(@PathVariable Long id) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(cards.revealOnce(actor.require("ROLE_CUSTOMER"), id));
    }
}
