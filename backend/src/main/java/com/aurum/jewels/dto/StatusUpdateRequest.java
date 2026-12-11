package com.aurum.jewels.dto;

import com.aurum.jewels.model.OrderStatus;
import jakarta.validation.constraints.NotNull;

/** Body for the admin changing an order's status: { "status": "SHIPPED" } */
public record StatusUpdateRequest(
        @NotNull(message = "Choose a status")
        OrderStatus status
) {}
