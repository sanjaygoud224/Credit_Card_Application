package com.samplebank.creditcard.service;

import com.samplebank.creditcard.entity.*; import org.springframework.stereotype.Component;
import java.util.*; import java.util.concurrent.atomic.AtomicLong;

@Component
public class InMemoryStore {
    public final Map<Long,User> users=new LinkedHashMap<>(), usersById=users; public final Map<Long,Customer> customers=new LinkedHashMap<>();
    public final Map<Long,Application> applications=new LinkedHashMap<>(); public final Map<Long,CreditScore> scores=new LinkedHashMap<>();
    public final Map<Long,Card> cards=new LinkedHashMap<>(); public final List<AuditLog> audits=new ArrayList<>(); public final Map<String,String> refreshTokens=new HashMap<>();
    public final AtomicLong ids=new AtomicLong();
    public InMemoryStore(){ User u=new User(); u.setId(ids.incrementAndGet()); u.setFirstName("Demo"); u.setLastName("Customer"); u.setEmail("demo@example.com"); u.setPasswordHash("Str0ng@Pass"); users.put(u.getId(),u); Customer c=new Customer(); c.setId(ids.incrementAndGet()); c.setUser(u); customers.put(c.getId(),c); }
    public User user(Long id){return users.get(id);} public Customer customerFor(User u){return customers.values().stream().filter(c->c.getUser()==u).findFirst().orElse(null);}
    public String id(String prefix,Long id){return prefix+"-"+id;}
}
