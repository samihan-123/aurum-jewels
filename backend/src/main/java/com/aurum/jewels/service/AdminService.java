package com.aurum.jewels.service;

import com.aurum.jewels.dto.AdminStatsResponse;
import com.aurum.jewels.dto.OrderResponse;
import com.aurum.jewels.exception.BadRequestException;
import com.aurum.jewels.exception.ResourceNotFoundException;
import com.aurum.jewels.model.*;
import com.aurum.jewels.repository.OrderRepository;
import com.aurum.jewels.repository.ProductRepository;
import com.aurum.jewels.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Store-owner features. Every endpoint that uses this is under /api/admin,
 * which SecurityConfig limits to the ADMIN role.
 */
@Service
public class AdminService {

    /**
     * Which status can move to which. Anything else is refused.
     *   PAID    -> SHIPPED or CANCELLED
     *   SHIPPED -> DELIVERED
     * DELIVERED and CANCELLED are final.
     */
    private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED = Map.of(
            OrderStatus.PAID, Set.of(OrderStatus.SHIPPED, OrderStatus.CANCELLED),
            OrderStatus.SHIPPED, Set.of(OrderStatus.DELIVERED));

    private static final int LOW_STOCK = 3;

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public AdminService(OrderRepository orderRepository, UserRepository userRepository,
                        ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public AdminStatsResponse getStats() {
        return new AdminStatsResponse(
                orderRepository.sumTotalByStatusIn(
                        List.of(OrderStatus.PAID, OrderStatus.SHIPPED, OrderStatus.DELIVERED)),
                orderRepository.countByStatusNot(OrderStatus.PENDING_PAYMENT),
                orderRepository.countByStatus(OrderStatus.PAID),
                orderRepository.countByStatus(OrderStatus.SHIPPED),
                orderRepository.countByStatus(OrderStatus.DELIVERED),
                orderRepository.countByStatus(OrderStatus.CANCELLED),
                userRepository.countByRole(Role.CUSTOMER),
                productRepository.count(),
                productRepository.countByStockLessThanEqual(LOW_STOCK));
    }

    /** status = null means all orders (except unfinished checkouts) */
    @Transactional(readOnly = true)
    public List<OrderResponse> getOrders(OrderStatus status) {
        List<Order> orders = (status == null)
                ? orderRepository.findByStatusNotOrderByCreatedAtDesc(OrderStatus.PENDING_PAYMENT)
                : orderRepository.findByStatusOrderByCreatedAtDesc(status);
        return orders.stream().map(OrderResponse::from).toList();
    }

    @Transactional
    public OrderResponse updateStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));

        OrderStatus current = order.getStatus();
        if (!ALLOWED.getOrDefault(current, Set.of()).contains(newStatus)) {
            throw new BadRequestException("An order that is " + current + " can't be changed to " + newStatus + ".");
        }

        // Cancelling puts the pieces back in stock.
        // (The money is refunded separately, from the Razorpay dashboard.)
        if (newStatus == OrderStatus.CANCELLED) {
            for (OrderItem item : order.getItems()) {
                Product product = item.getProduct();
                if (product != null) {
                    product.setStock(product.getStock() + item.getQuantity());
                }
            }
        }

        order.setStatus(newStatus);
        return OrderResponse.from(order);
    }
}
