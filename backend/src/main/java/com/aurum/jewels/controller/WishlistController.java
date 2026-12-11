package com.aurum.jewels.controller;

import com.aurum.jewels.dto.ProductResponse;
import com.aurum.jewels.service.WishlistService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Signed-in users only.
 *
 * GET    /api/wishlist               -> my saved products
 * POST   /api/wishlist/{productId}   -> save a product
 * DELETE /api/wishlist/{productId}   -> unsave a product
 */
@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public List<ProductResponse> getWishlist(@AuthenticationPrincipal UserDetails user) {
        return wishlistService.getWishlist(user.getUsername());
    }

    @PostMapping("/{productId}")
    public List<ProductResponse> add(@AuthenticationPrincipal UserDetails user, @PathVariable Long productId) {
        return wishlistService.add(user.getUsername(), productId);
    }

    @DeleteMapping("/{productId}")
    public List<ProductResponse> remove(@AuthenticationPrincipal UserDetails user, @PathVariable Long productId) {
        return wishlistService.remove(user.getUsername(), productId);
    }
}
