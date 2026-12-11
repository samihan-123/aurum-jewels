package com.aurum.jewels.dto;

import java.math.BigDecimal;

/** One bag line: the product (with today's price), how many, and the line total. */
public record CartItemResponse(
        Long id,
        ProductResponse product,
        Integer quantity,
        BigDecimal lineTotal
) {}
