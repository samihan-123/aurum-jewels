package com.aurum.jewels.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** Body for "add to bag": { "productId": 3, "quantity": 1 } */
public record CartItemRequest(
        @NotNull(message = "Choose a product")
        Long productId,

        @NotNull @Min(value = 1, message = "Quantity must be at least 1")
        @Max(value = 10, message = "You can add up to 10 of one piece")
        Integer quantity
) {}
