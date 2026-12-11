package com.aurum.jewels.dto;

import java.math.BigDecimal;

/**
 * How a product's price is built up. Shown on the product detail page.
 * total = metalValue + makingCharges + gst
 */
public record PriceBreakdown(
        BigDecimal ratePerGram,
        BigDecimal metalValue,
        BigDecimal makingCharges,
        BigDecimal gst,
        BigDecimal total
) {}
