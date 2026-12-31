package com.samplebank.creditcard.service;

import com.samplebank.creditcard.dto.request.PinChangeRequest;
import com.samplebank.creditcard.dto.response.PinChangeResponse;

public interface PinService {
    PinChangeResponse change(Long userId, PinChangeRequest request);
}
