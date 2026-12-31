package com.samplebank.creditcard.controller;
import com.samplebank.creditcard.service.BackendService; import jakarta.servlet.http.HttpServletResponse; import org.springframework.http.ResponseEntity; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/v1/auth") public class AuthController { private final BackendService s; public AuthController(BackendService s){this.s=s;}
 @GetMapping("/csrf") public Map<String,String> csrf(){return Map.of("headerName","X-XSRF-TOKEN","token",UUID.randomUUID().toString());}
 @PostMapping("/register") public Map<String,Object> register(@RequestBody Map<String,Object> r){return s.register(r);}
 @PostMapping("/login") public Map<String,Object> login(@RequestBody Map<String,Object> r){return s.login(r);}
 @PostMapping("/refresh") public Map<String,Integer> refresh(){return Map.of("expiresInSeconds",900);}
 @PostMapping("/logout") public ResponseEntity<Void> logout(){return ResponseEntity.noContent().build();}
 @GetMapping("/me") public Map<String,Object> me(){return s.me();}
 @PutMapping("/password") public ResponseEntity<Void> password(@RequestBody Map<String,Object> r){s.changePassword(r);return ResponseEntity.noContent().build();}
}
