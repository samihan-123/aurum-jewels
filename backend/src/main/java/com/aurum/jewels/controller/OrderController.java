package com.aurum.jewels.controller;

import com.aurum.jewels.dto.AddressRequest;
import com.aurum.jewels.dto.CheckoutResponse;
import com.aurum.jewels.dto.OrderResponse;
import com.aurum.jewels.dto.VerifyPaymentRequest;
import com.aurum.jewels.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Signed-in users only.
 *
 * GET  /api/orders/payment-mode    -> { "mode": "RAZORPAY" } or { "mode": "DEMO" }
 * POST /api/orders/checkout        -> create an order from the bag (body: address)
 * POST /api/orders/{id}/verify     -> confirm a Razorpay payment
 * POST /api/orders/{id}/demo-pay   -> confirm a demo payment (only when Razorpay isn't set up)
 * GET  /api/orders                 -> my orders
 * GET  /api/orders/{id}            -> one of my orders
 */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping("/payment-mode")
    public Map<String, String> paymentMode() {
        return Map.of("mode", orderService.getPaymentMode());
    }

    @PostMapping("/checkout")
    public CheckoutResponse checkout(@AuthenticationPrincipal UserDetails user,
                                     @Valid @RequestBody AddressRequest address) {
        return orderService.checkout(user.getUsername(), address);
    }

    @PostMapping("/{id}/verify")
    public OrderResponse verify(@AuthenticationPrincipal UserDetails user, @PathVariable Long id,
                                @Valid @RequestBody VerifyPaymentRequest request) {
        return orderService.verifyPayment(user.getUsername(), id, request);
    }

    @PostMapping("/{id}/demo-pay")
    public OrderResponse demoPay(@AuthenticationPrincipal UserDetails user, @PathVariable Long id) {
        return orderService.demoPay(user.getUsername(), id);
    }

    @GetMapping
    public List<OrderResponse> myOrders(@AuthenticationPrincipal UserDetails user) {
        return orderService.getMyOrders(user.getUsername());
    }

    @GetMapping("/{id}")
    public OrderResponse myOrder(@AuthenticationPrincipal UserDetails user, @PathVariable Long id) {
        return orderService.getMyOrder(user.getUsername(), id);
    }
}
