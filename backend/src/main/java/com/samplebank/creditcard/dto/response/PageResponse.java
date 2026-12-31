package com.samplebank.creditcard.dto.response;

import java.util.List;
import org.springframework.data.domain.*;

public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {
    public static <T> PageResponse<T> of(Page<T> data) {
        return new PageResponse<>(data.getContent(), data.getNumber(), data.getSize(),
                data.getTotalElements(), data.getTotalPages());
    }

    public static Pageable request(int page, int size) {
        return PageRequest.of(page, size, Sort.by("id").descending());
    }
}
