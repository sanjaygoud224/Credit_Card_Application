package com.samplebank.creditcard.controller;
import com.samplebank.creditcard.service.BackendService; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/v1/admin") public class AdminController {private final BackendService s;public AdminController(BackendService s){this.s=s;}
 @GetMapping("/users") public Map<String,Object> users(){return ApplicationController.page(new ArrayList<>(List.of(s.me())));}
 @PostMapping("/users") public Map<String,Object> create(@RequestBody Map<String,Object> r){return s.staffUser(r);}
 @PatchMapping("/users/{id}") public Map<String,Object> update(@PathVariable String id,@RequestBody Map<String,Object> r){Map<String,Object> m=new LinkedHashMap<>(s.me());m.putAll(r);m.put("userId",id);return m;}
 @GetMapping("/audit-logs") public Map<String,Object> audits(){return ApplicationController.page(List.of());}
 @GetMapping("/dashboard") public Map<String,Object> dashboard(){return s.dashboard();}
}
