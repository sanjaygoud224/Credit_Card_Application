package com.samplebank.creditcard.repository; import com.samplebank.creditcard.entity.User; import java.util.*; public interface UserRepository { Optional<User> findByEmail(String email); }
