package com.samplebank.creditcard.controller;
import com.samplebank.creditcard.service.BackendService; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/v1/internal") public class InternalController {private final BackendService s;public InternalController(BackendService s){this.s=s;}
 @PostMapping("/scores/evaluate") public Map<String,Object> evaluate(@RequestBody Map<String,Object> r){return s.evaluate(r);}
 @GetMapping("/scores/{customerId}") public Map<String,Object> score(@PathVariable String customerId){Map<String,Object> r=new LinkedHashMap<>();r.put("customerId",customerId);r.put("score",150);r.put("source","EXISTING");return r;}
 @PostMapping("/cards") public Map<String,Object> issue(@RequestBody Map<String,Object> r){return s.issue(r);}
 @PostMapping("/cards/verify") public Map<String,Object> verify(@RequestBody Map<String,Object> r){return Map.of("cardId","CARD-1");}
 @PutMapping("/cards/{id}/pin") public org.springframework.http.ResponseEntity<Void> updatePin(@PathVariable String id,@RequestBody Map<String,Object> r){return org.springframework.http.ResponseEntity.noContent().build();}
}
