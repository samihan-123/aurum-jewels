package com.aurum.jewels.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * The whole bag. Every cart endpoint returns this, so the frontend can
 * simply replace its copy with the new one after each change.
 * total already includes GST, because each product price does.
 */
public record CartResponse(
        List<CartItemResponse> items,
        Integer itemCount,
        BigDecimal total
) {}
