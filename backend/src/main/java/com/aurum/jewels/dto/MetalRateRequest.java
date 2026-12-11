package com.aurum.jewels.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record MetalRateRequest(
        @NotNull @Positive(message = "Rate must be more than 0")
        BigDecimal ratePerGram
) {}
