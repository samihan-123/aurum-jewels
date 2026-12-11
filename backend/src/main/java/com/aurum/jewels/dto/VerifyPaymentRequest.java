package com.aurum.jewels.dto;

import jakarta.validation.constraints.NotBlank;

/** What Razorpay hands the browser after a successful payment */
public record VerifyPaymentRequest(
        @NotBlank String razorpayOrderId,
        @NotBlank String razorpayPaymentId,
        @NotBlank String razorpaySignature
) {}
