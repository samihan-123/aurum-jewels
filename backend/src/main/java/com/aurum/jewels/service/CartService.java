package com.aurum.jewels.service;

import com.aurum.jewels.dto.CartItemRequest;
import com.aurum.jewels.dto.CartItemResponse;
import com.aurum.jewels.dto.CartResponse;
import com.aurum.jewels.dto.ProductResponse;
import com.aurum.jewels.exception.BadRequestException;
import com.aurum.jewels.exception.ResourceNotFoundException;
import com.aurum.jewels.model.CartItem;
import com.aurum.jewels.model.Product;
import com.aurum.jewels.model.User;
import com.aurum.jewels.repository.CartItemRepository;
import com.aurum.jewels.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * The bag. Every method takes the signed-in user's email (from the JWT),
 * so a user can only ever see and change their OWN bag.
 */
@Service
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    public CartService(CartItemRepository cartItemRepository, UserRepository userRepository,
                       ProductService productService) {
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
        this.productService = productService;
    }

    @Transactional(readOnly = true)
    public CartResponse getCart(String email) {
        return buildCart(findUser(email));
    }

    @Transactional
    public CartResponse addItem(String email, CartItemRequest request) {
        User user = findUser(email);
        Product product = productService.findOrThrow(request.productId());

        // Already in the bag? Add to the existing quantity instead of a second line.
        CartItem item = cartItemRepository.findByUserAndProduct(user, product)
                .orElse(new CartItem(user, product, 0));
        int newQuantity = item.getQuantity() + request.quantity();

        checkStock(product, newQuantity);
        item.setQuantity(newQuantity);
        cartItemRepository.save(item);
        return buildCart(user);
    }

    @Transactional
    public CartResponse updateQuantity(String email, Long itemId, int quantity) {
        User user = findUser(email);
        CartItem item = findItem(user, itemId);
        checkStock(item.getProduct(), quantity);
        item.setQuantity(quantity);
        return buildCart(user);
    }

    @Transactional
    public CartResponse removeItem(String email, Long itemId) {
        User user = findUser(email);
        cartItemRepository.delete(findItem(user, itemId));
        return buildCart(user);
    }

    @Transactional
    public CartResponse clear(String email) {
        User user = findUser(email);
        cartItemRepository.deleteByUser(user);
        return buildCart(user);
    }

    // ---------- helpers ----------

    private void checkStock(Product product, int quantity) {
        if (product.getStock() <= 0) {
            throw new BadRequestException(product.getName() + " is out of stock.");
        }
        if (quantity > product.getStock()) {
            throw new BadRequestException("Only " + product.getStock() + " of " + product.getName() + " left in stock.");
        }
        if (quantity > 10) {
            throw new BadRequestException("You can add up to 10 of one piece.");
        }
    }

    // findByIdAndUser: the item must belong to THIS user, so nobody can edit another person's bag
    private CartItem findItem(User user, Long itemId) {
        return cartItemRepository.findByIdAndUser(itemId, user)
                .orElseThrow(() -> new ResourceNotFoundException("That item isn't in your bag."));
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
    }

    private CartResponse buildCart(User user) {
        List<CartItemResponse> items = cartItemRepository.findByUserOrderByIdAsc(user).stream()
                .map(item -> {
                    ProductResponse product = productService.toResponse(item.getProduct());
                    BigDecimal lineTotal = product.price().multiply(BigDecimal.valueOf(item.getQuantity()));
                    return new CartItemResponse(item.getId(), product, item.getQuantity(), lineTotal);
                })
                .toList();

        int itemCount = items.stream().mapToInt(CartItemResponse::quantity).sum();
        BigDecimal total = items.stream()
                .map(CartItemResponse::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartResponse(items, itemCount, total);
    }
}
