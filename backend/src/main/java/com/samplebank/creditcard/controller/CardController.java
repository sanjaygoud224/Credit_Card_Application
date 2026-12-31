package com.samplebank.creditcard.controller;
import com.samplebank.creditcard.service.BackendService; import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/v1/cards") public class CardController {private final BackendService s;public CardController(BackendService s){this.s=s;}
 @GetMapping public List<Map<String,Object>> list(){return s.cards();}
 @GetMapping("/{id}") public Map<String,Object> get(@PathVariable String id){return s.cards().stream().filter(x->x.get("cardId").equals(id)).findFirst().orElseThrow();}
 @PostMapping("/credentials/{applicationId}") public ResponseEntity<Map<String,Object>> reveal(@PathVariable String applicationId){return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(s.reveal(ApplicationController.parse(applicationId)));}
}
