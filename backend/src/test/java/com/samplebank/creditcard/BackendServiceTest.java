package com.samplebank.creditcard;
import com.samplebank.creditcard.service.BackendService; import com.samplebank.creditcard.service.InMemoryStore; import org.junit.jupiter.api.Test; import java.math.BigDecimal; import static org.junit.jupiter.api.Assertions.*;
class BackendServiceTest { @Test void scoreRulesMatchContract(){BackendService s=new BackendService(new InMemoryStore());assertEquals(500,s.score(new BigDecimal("200001"),0));assertEquals(300,s.score(new BigDecimal("1000"),2));assertEquals(150,s.score(new BigDecimal("50000"),0));assertEquals(50,s.score(new BigDecimal("49999"),0));} }
