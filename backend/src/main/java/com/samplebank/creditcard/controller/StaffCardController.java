package com.samplebank.creditcard.controller;
import com.samplebank.creditcard.service.BackendService; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/v1/staff/cards") public class StaffCardController {private final BackendService s;public StaffCardController(BackendService s){this.s=s;} @PostMapping("/{id}/unlock") public Map<String,Object> unlock(@PathVariable String id,@RequestBody(required=false) Map<String,Object> r){return Map.of("cardId",id,"status","PIN_CHANGE_REQUIRED");}}
