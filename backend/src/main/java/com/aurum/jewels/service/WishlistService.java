package com.aurum.jewels.service;

import com.aurum.jewels.dto.ProductResponse;
import com.aurum.jewels.exception.ResourceNotFoundException;
import com.aurum.jewels.model.Product;
import com.aurum.jewels.model.User;
import com.aurum.jewels.model.WishlistItem;
import com.aurum.jewels.repository.UserRepository;
import com.aurum.jewels.repository.WishlistItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {

    private final WishlistItemRepository wishlistItemRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    public WishlistService(WishlistItemRepository wishlistItemRepository, UserRepository userRepository,
                           ProductService productService) {
        this.wishlistItemRepository = wishlistItemRepository;
        this.userRepository = userRepository;
        this.productService = productService;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getWishlist(String email) {
        return wishlistItemRepository.findByUserOrderByCreatedAtDesc(findUser(email)).stream()
                .map(item -> productService.toResponse(item.getProduct()))
                .toList();
    }

    /** Saving something that's already saved does nothing (no error, no duplicate). */
    @Transactional
    public List<ProductResponse> add(String email, Long productId) {
        User user = findUser(email);
        Product product = productService.findOrThrow(productId);
        if (!wishlistItemRepository.existsByUserAndProduct(user, product)) {
            wishlistItemRepository.save(new WishlistItem(user, product));
        }
        return getWishlist(email);
    }

    @Transactional
    public List<ProductResponse> remove(String email, Long productId) {
        User user = findUser(email);
        Product product = productService.findOrThrow(productId);
        wishlistItemRepository.findByUserAndProduct(user, product)
                .ifPresent(wishlistItemRepository::delete);
        return getWishlist(email);
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
    }
}
