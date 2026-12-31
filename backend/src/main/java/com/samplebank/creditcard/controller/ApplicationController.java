package com.samplebank.creditcard.controller;
import com.samplebank.creditcard.service.BackendService; import org.springframework.web.bind.annotation.*; import java.util.*;
@RestController @RequestMapping("/api/v1/applications") public class ApplicationController {private final BackendService s;public ApplicationController(BackendService s){this.s=s;}
 @PostMapping public Map<String,Object> submit(@RequestBody Map<String,Object> r){Map<String,Object> request=new LinkedHashMap<>(r);Object employment=r.get("employment");if(employment instanceof Map<?,?> e){request.put("employmentType",e.get("type"));request.put("employerName",e.get("employerName"));request.put("annualSalaryUsd",e.get("annualSalaryUsd"));request.put("existingCardCount",e.containsKey("existingCardCount")?e.get("existingCardCount"):0);}Object identity=r.get("identity");if(identity instanceof Map<?,?> i){request.put("identityType",i.get("type"));request.put("identityNumber",i.get("number"));}return s.submit(request);}
 @GetMapping public Map<String,Object> list(){return page(s.apps());}
 @GetMapping("/{id}") public Map<String,Object> get(@PathVariable String id){return s.app(parse(id));}
 static Long parse(String id){return Long.valueOf(id.replaceAll("[^0-9]",""));} static Map<String,Object> page(List<?> l){return Map.of("content",l,"page",0,"size",20,"totalElements",l.size(),"totalPages",l.isEmpty()?0:1);}
}
