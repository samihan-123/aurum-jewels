package com.aurum.jewels.dto;

import java.math.BigDecimal;

/**
 * Everything the frontend needs to open the Razorpay payment window.
 * paymentMode is "RAZORPAY" when keys are set, or "DEMO" when they aren't.
 * The key ID is public by design; the key SECRET never leaves the server.
 */
public record CheckoutResponse(
        Long orderId,
        BigDecimal total,
        long amountInPaise,
        String currency,
        String paymentMode,
        String razorpayKeyId,
        String razorpayOrderId,
        String customerName,
        String customerEmail,
        String customerPhone
) {}
