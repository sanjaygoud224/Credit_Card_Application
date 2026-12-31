package com.samplebank.creditcard.repository; import com.samplebank.creditcard.entity.Customer; import java.util.*; public interface CustomerRepository { Optional<Customer> findByUserId(Long id); }
