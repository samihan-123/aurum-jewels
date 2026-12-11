package com.aurum.jewels.controller;

import com.aurum.jewels.dto.AdminStatsResponse;
import com.aurum.jewels.dto.OrderResponse;
import com.aurum.jewels.dto.StatusUpdateRequest;
import com.aurum.jewels.model.OrderStatus;
import com.aurum.jewels.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Admin only (SecurityConfig: /api/admin/** needs ROLE_ADMIN).
 *
 * GET /api/admin/stats                -> numbers for the overview
 * GET /api/admin/orders?status=PAID   -> all orders, optionally by status
 * PUT /api/admin/orders/{id}/status   -> { "status": "SHIPPED" }
 *
 * Products and rates are managed with the existing endpoints
 * (POST/PUT/DELETE /api/products, PUT /api/rates/{id}), which are admin-only too.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public AdminStatsResponse stats() {
        return adminService.getStats();
    }

    @GetMapping("/orders")
    public List<OrderResponse> orders(@RequestParam(required = false) OrderStatus status) {
        return adminService.getOrders(status);
    }

    @PutMapping("/orders/{id}/status")
    public OrderResponse updateStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdateRequest request) {
        return adminService.updateStatus(id, request.status());
    }
}
