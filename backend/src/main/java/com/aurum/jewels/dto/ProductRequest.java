package com.aurum.jewels.dto;

import com.aurum.jewels.model.Category;
import com.aurum.jewels.model.Metal;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

/** The JSON body the client sends to create or update a product. */
public record ProductRequest(
        @NotBlank(message = "Name is required")
        String name,

        @Size(max = 1000)
        String description,

        @NotNull(message = "Category is required")
        Category category,

        @NotNull(message = "Metal is required")
        Metal metal,

        @NotBlank(message = "Purity is required")
        String purity,

        @NotNull @Positive(message = "Weight must be more than 0")
        BigDecimal weightGrams,

        @NotNull @PositiveOrZero
        BigDecimal makingCharges,

        String imageUrl,

        @NotNull @PositiveOrZero
        Integer stock
) {}
