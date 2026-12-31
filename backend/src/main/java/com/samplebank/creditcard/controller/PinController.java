package com.samplebank.creditcard.controller;
import com.samplebank.creditcard.service.BackendService; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/v1/pin") public class PinController {private final BackendService s;public PinController(BackendService s){this.s=s;} @PostMapping("/change") public Map<String,Object> change(@RequestBody Map<String,Object> r){return s.changePin(r);}}
