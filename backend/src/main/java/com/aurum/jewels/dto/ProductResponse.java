package com.aurum.jewels.dto;

import com.aurum.jewels.model.Category;
import com.aurum.jewels.model.Metal;

import java.math.BigDecimal;

/** The JSON the API sends back. Includes the calculated price. */
public record ProductResponse(
        Long id,
        String name,
        String description,
        Category category,
        Metal metal,
        String purity,
        BigDecimal weightGrams,
        String imageUrl,
        Integer stock,
        BigDecimal price,
        PriceBreakdown priceBreakdown
) {}
