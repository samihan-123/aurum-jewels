package com.aurum.jewels.dto;

import java.math.BigDecimal;

/** Numbers for the admin overview cards */
public record AdminStatsResponse(
        BigDecimal revenue,       // paid + shipped + delivered orders
        long totalOrders,         // all orders except unfinished checkouts
        long ordersToShip,        // PAID, waiting to be shipped
        long ordersShipped,
        long ordersDelivered,
        long ordersCancelled,
        long customers,
        long products,
        long lowStockProducts     // 3 or fewer left
) {}
