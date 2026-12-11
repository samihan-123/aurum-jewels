package com.aurum.jewels.controller;

import com.aurum.jewels.dto.CartItemRequest;
import com.aurum.jewels.dto.CartResponse;
import com.aurum.jewels.dto.QuantityRequest;
import com.aurum.jewels.service.CartService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/**
 * All of these need a signed-in user (SecurityConfig: anyRequest().authenticated()).
 *
 * GET    /api/cart                  -> my bag
 * POST   /api/cart/items            -> add { productId, quantity }
 * PUT    /api/cart/items/{itemId}   -> change quantity { quantity }
 * DELETE /api/cart/items/{itemId}   -> remove one line
 * DELETE /api/cart                  -> empty the bag
 */
@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public CartResponse getCart(@AuthenticationPrincipal UserDetails user) {
        return cartService.getCart(user.getUsername());
    }

    @PostMapping("/items")
    public CartResponse addItem(@AuthenticationPrincipal UserDetails user,
                                @Valid @RequestBody CartItemRequest request) {
        return cartService.addItem(user.getUsername(), request);
    }

    @PutMapping("/items/{itemId}")
    public CartResponse updateQuantity(@AuthenticationPrincipal UserDetails user,
                                       @PathVariable Long itemId,
                                       @Valid @RequestBody QuantityRequest request) {
        return cartService.updateQuantity(user.getUsername(), itemId, request.quantity());
    }

    @DeleteMapping("/items/{itemId}")
    public CartResponse removeItem(@AuthenticationPrincipal UserDetails user, @PathVariable Long itemId) {
        return cartService.removeItem(user.getUsername(), itemId);
    }

    @DeleteMapping
    public CartResponse clear(@AuthenticationPrincipal UserDetails user) {
        return cartService.clear(user.getUsername());
    }
}
