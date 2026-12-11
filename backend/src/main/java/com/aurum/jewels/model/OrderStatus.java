package com.aurum.jewels.model;

/**
 * PENDING_PAYMENT -> PAID -> SHIPPED -> DELIVERED
 * An order can be CANCELLED by the admin (Milestone 5).
 * PENDING_PAYMENT orders are checkouts where the payment was never completed.
 */
public enum OrderStatus {
    PENDING_PAYMENT,
    PAID,
    SHIPPED,
    DELIVERED,
    CANCELLED
}
