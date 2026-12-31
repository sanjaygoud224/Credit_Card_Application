package com.samplebank.creditcard.repository; import com.samplebank.creditcard.entity.Card; import java.util.*; public interface CardRepository { Optional<Card> findById(Long id); }
