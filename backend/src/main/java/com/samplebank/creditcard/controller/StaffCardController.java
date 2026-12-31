package com.samplebank.creditcard.controller;
import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/v1/staff/cards") public class StaffCardController { @PostMapping("/{id}/unlock") public Map<String,Object> unlock(@PathVariable String id,@RequestBody(required=false) Map<String,Object> r){return Map.of("cardId",id,"status","PIN_CHANGE_REQUIRED");}}
