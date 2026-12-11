package com.aurum.jewels.dto;

import com.aurum.jewels.model.Order;
import com.aurum.jewels.model.OrderItem;
import com.aurum.jewels.model.OrderStatus;
import com.aurum.jewels.model.ShippingAddress;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        OrderStatus status,
        BigDecimal total,
        int itemCount,
        LocalDateTime createdAt,
        LocalDateTime paidAt,
        String paymentId,
        String customerName,
        String customerEmail,
        ShippingAddress shippingAddress,
        List<OrderItemResponse> items
) {

    public static OrderResponse from(Order order) {
        List<OrderItemResponse> items = order.getItems().stream()
                .map(OrderResponse::toItem)
                .toList();
        int count = items.stream().mapToInt(OrderItemResponse::quantity).sum();
        return new OrderResponse(
                order.getId(), order.getStatus(), order.getTotal(), count,
                order.getCreatedAt(), order.getPaidAt(), order.getPaymentId(),
                order.getUser().getName(), order.getUser().getEmail(),
                order.getShippingAddress(), items);
    }

    private static OrderItemResponse toItem(OrderItem i) {
        Long productId = i.getProduct() == null ? null : i.getProduct().getId();
        return new OrderItemResponse(
                productId, i.getProductName(), i.getCategory(), i.getMetal(), i.getPurity(),
                i.getWeightGrams(), i.getImageUrl(), i.getUnitPrice(), i.getQuantity(), i.getLineTotal());
    }
}
