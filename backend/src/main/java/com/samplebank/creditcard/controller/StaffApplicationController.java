package com.samplebank.creditcard.controller;
import com.samplebank.creditcard.service.BackendService; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/v1/staff/applications") public class StaffApplicationController {private final BackendService s;public StaffApplicationController(BackendService s){this.s=s;} @GetMapping public Map<String,Object> list(){return ApplicationController.page(s.apps());} @GetMapping("/{id}") public Map<String,Object> get(@PathVariable String id){return s.app(ApplicationController.parse(id));}}
