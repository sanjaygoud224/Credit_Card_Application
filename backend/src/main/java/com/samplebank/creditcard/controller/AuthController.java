package com.samplebank.creditcard.controller;
import com.samplebank.creditcard.security.JwtService; import com.samplebank.creditcard.service.BackendService; import jakarta.servlet.http.Cookie; import jakarta.servlet.http.HttpServletResponse; import org.springframework.http.ResponseEntity; import org.springframework.security.core.Authentication; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/v1/auth") public class AuthController { private final BackendService s; private final JwtService jwtService; public AuthController(BackendService s,JwtService jwtService){this.s=s;this.jwtService=jwtService;}
 @GetMapping("/csrf") public Map<String,String> csrf(){return Map.of("headerName","X-XSRF-TOKEN","token",UUID.randomUUID().toString());}
 @PostMapping("/register") public Map<String,Object> register(@RequestBody Map<String,Object> r){return s.register(r);}
 @PostMapping("/login") public Map<String,Object> login(@RequestBody Map<String,Object> r,HttpServletResponse response){Map<String,Object> result=s.login(r);String userId=String.valueOf(result.get("userId")).replaceAll("[^0-9]","");String role=String.valueOf(result.get("role"));setCookie(response,"accessToken",jwtService.createAccessToken(Long.valueOf(userId),role),900,"/api");setCookie(response,"refreshToken",UUID.randomUUID().toString(),604800,"/api/v1/auth");result.remove("accessToken");result.remove("refreshToken");return result;}
 @PostMapping("/refresh") public Map<String,Integer> refresh(){return Map.of("expiresInSeconds",900);}
 @PostMapping("/logout") public ResponseEntity<Void> logout(HttpServletResponse response){setCookie(response,"accessToken","",0,"/api");setCookie(response,"refreshToken","",0,"/api/v1/auth");return ResponseEntity.noContent().build();}
 @GetMapping("/me") public Map<String,Object> me(Authentication authentication){return authentication==null?s.me():s.me(Long.valueOf(authentication.getName()));}
 @PutMapping("/password") public ResponseEntity<Void> password(@RequestBody Map<String,Object> r){s.changePassword(r);return ResponseEntity.noContent().build();}
 private void setCookie(HttpServletResponse response,String name,String value,int maxAge,String path){Cookie cookie=new Cookie(name,value);cookie.setHttpOnly(true);cookie.setPath(path);cookie.setMaxAge(maxAge);response.addCookie(cookie);}
}
