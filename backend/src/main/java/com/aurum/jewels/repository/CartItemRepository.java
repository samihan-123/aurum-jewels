package com.aurum.jewels.repository;

import com.aurum.jewels.model.CartItem;
import com.aurum.jewels.model.Product;
import com.aurum.jewels.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    List<CartItem> findByUserOrderByIdAsc(User user);

    Optional<CartItem> findByUserAndProduct(User user, Product product);

    Optional<CartItem> findByIdAndUser(Long id, User user);

    void deleteByUser(User user);

    void deleteByProduct(Product product);
}
