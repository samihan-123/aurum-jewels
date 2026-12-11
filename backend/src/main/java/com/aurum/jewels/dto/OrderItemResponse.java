package com.aurum.jewels.dto;

import com.aurum.jewels.model.Category;
import com.aurum.jewels.model.Metal;

import java.math.BigDecimal;

public record OrderItemResponse(
        Long productId,
        String productName,
        Category category,
        Metal metal,
        String purity,
        BigDecimal weightGrams,
        String imageUrl,
        BigDecimal unitPrice,
        Integer quantity,
        BigDecimal lineTotal
) {}
