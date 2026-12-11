package com.aurum.jewels.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** Body for changing a bag line's quantity: { "quantity": 2 } */
public record QuantityRequest(
        @NotNull @Min(value = 1, message = "Quantity must be at least 1")
        @Max(value = 10, message = "You can add up to 10 of one piece")
        Integer quantity
) {}
