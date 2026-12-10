package com.pawsstore.shop.dto;

import java.math.BigDecimal;
import java.util.List;

public record ProductProjection(
        Long id,
        String title,
        String description,
        BigDecimal price,
        BigDecimal rating,
        List<String> images,
        Long stockQuantity
) {
}