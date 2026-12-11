package com.aurum.jewels.service;

import com.aurum.jewels.dto.*;
import com.aurum.jewels.exception.BadRequestException;
import com.aurum.jewels.exception.ResourceNotFoundException;
import com.aurum.jewels.model.*;
import com.aurum.jewels.repository.CartItemRepository;
import com.aurum.jewels.repository.OrderRepository;
import com.aurum.jewels.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Checkout and orders.
 *
 *  1. checkout()  : bag -> new order (PENDING_PAYMENT), prices locked, Razorpay order created
 *  2. the customer pays in the Razorpay window (in the browser)
 *  3. verifyPayment(): check Razorpay's signature -> order PAID, stock reduced, bag emptied
 *
 * If the customer closes the payment window, the order stays PENDING_PAYMENT,
 * the bag is untouched, and they can simply check out again.
 */
@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final ProductService productService;
    private final RazorpayService razorpayService;

    public OrderService(OrderRepository orderRepository, CartItemRepository cartItemRepository,
                        UserRepository userRepository, ProductService productService,
                        RazorpayService razorpayService) {
        this.orderRepository = orderRepository;
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
        this.productService = productService;
        this.razorpayService = razorpayService;
    }

    public String getPaymentMode() {
        return razorpayService.isEnabled() ? "RAZORPAY" : "DEMO";
    }

    @Transactional
    public CheckoutResponse checkout(String email, AddressRequest address) {
        User user = findUser(email);
        List<CartItem> cartItems = cartItemRepository.findByUserOrderByIdAsc(user);
        if (cartItems.isEmpty()) {
            throw new BadRequestException("Your bag is empty.");
        }

        Order order = new Order();
        order.setUser(user);
        order.setShippingAddress(new ShippingAddress(
                address.fullName().trim(), address.phone().trim(), address.line1().trim(),
                address.line2() == null ? null : address.line2().trim(),
                address.city().trim(), address.state().trim(), address.pincode().trim()));

        BigDecimal total = BigDecimal.ZERO;
        for (CartItem cartItem : cartItems) {
            Product product = cartItem.getProduct();
            int quantity = cartItem.getQuantity();
            if (quantity > product.getStock()) {
                throw new BadRequestException("Only " + product.getStock() + " of " + product.getName()
                        + " left. Update your bag and try again.");
            }

            // Today's price, calculated once and then frozen into the order
            ProductResponse priced = productService.toResponse(product);
            PriceBreakdown b = priced.priceBreakdown();
            BigDecimal lineTotal = priced.price().multiply(BigDecimal.valueOf(quantity));

            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setProductName(product.getName());
            item.setCategory(product.getCategory());
            item.setMetal(product.getMetal());
            item.setPurity(product.getPurity());
            item.setWeightGrams(product.getWeightGrams());
            item.setImageUrl(product.getImageUrl());
            item.setRatePerGram(b.ratePerGram());
            item.setMakingCharges(b.makingCharges());
            item.setGst(b.gst());
            item.setUnitPrice(priced.price());
            item.setQuantity(quantity);
            item.setLineTotal(lineTotal);
            order.addItem(item);

            total = total.add(lineTotal);
        }
        order.setTotal(total);
        Order saved = orderRepository.save(order);

        long amountInPaise = total.multiply(BigDecimal.valueOf(100)).longValueExact();
        String razorpayOrderId = null;
        if (razorpayService.isEnabled()) {
            razorpayOrderId = razorpayService.createOrder(amountInPaise, "aurum_" + saved.getId());
            saved.setRazorpayOrderId(razorpayOrderId);
        }

        return new CheckoutResponse(
                saved.getId(), total, amountInPaise, "INR", getPaymentMode(),
                razorpayService.isEnabled() ? razorpayService.getKeyId() : null,
                razorpayOrderId, user.getName(), user.getEmail(), address.phone());
    }

    @Transactional
    public OrderResponse verifyPayment(String email, Long orderId, VerifyPaymentRequest request) {
        Order order = findOrder(email, orderId);
        if (order.getStatus() == OrderStatus.PAID) {
            return OrderResponse.from(order); // already done (e.g. the page was refreshed)
        }
        if (order.getStatus() != OrderStatus.PENDING_PAYMENT || !razorpayService.isEnabled()) {
            throw new BadRequestException("This order can't be paid now.");
        }
        boolean matchesOrder = request.razorpayOrderId().equals(order.getRazorpayOrderId());
        boolean genuine = razorpayService.verifySignature(
                request.razorpayOrderId(), request.razorpayPaymentId(), request.razorpaySignature());
        if (!matchesOrder || !genuine) {
            throw new BadRequestException("We couldn't verify this payment. If money was taken, it will be refunded by Razorpay.");
        }
        markPaid(order, request.razorpayPaymentId());
        return OrderResponse.from(order);
    }

    /** Only works when Razorpay keys are NOT set: lets you test the whole flow without paying */
    @Transactional
    public OrderResponse demoPay(String email, Long orderId) {
        if (razorpayService.isEnabled()) {
            throw new BadRequestException("Demo payments are off because Razorpay is set up.");
        }
        Order order = findOrder(email, orderId);
        if (order.getStatus() != OrderStatus.PENDING_PAYMENT) {
            return OrderResponse.from(order);
        }
        markPaid(order, "DEMO-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        return OrderResponse.from(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(String email) {
        return orderRepository.findByUserAndStatusNotOrderByCreatedAtDesc(findUser(email), OrderStatus.PENDING_PAYMENT)
                .stream()
                .map(OrderResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getMyOrder(String email, Long orderId) {
        return OrderResponse.from(findOrder(email, orderId));
    }

    // ---------- helpers ----------

    private void markPaid(Order order, String paymentId) {
        order.setStatus(OrderStatus.PAID);
        order.setPaymentId(paymentId);
        order.setPaidAt(LocalDateTime.now());

        // Reduce stock. (Simplification for this project: stock was checked at checkout;
        // a real shop would also reserve stock during payment.)
        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            if (product != null) {
                product.setStock(Math.max(0, product.getStock() - item.getQuantity()));
            }
        }
        cartItemRepository.deleteByUser(order.getUser());
    }

    private Order findOrder(String email, Long orderId) {
        return orderRepository.findByIdAndUser(orderId, findUser(email))
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
    }
}
