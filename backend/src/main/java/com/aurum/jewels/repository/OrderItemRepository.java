package com.aurum.jewels.repository;

import com.aurum.jewels.model.OrderItem;
import com.aurum.jewels.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    /**
     * When a product is deleted, old orders keep their snapshot
     * but lose the link to the product.
     */
    @Modifying
    @Query("UPDATE OrderItem i SET i.product = null WHERE i.product = :product")
    void unlinkProduct(@Param("product") Product product);
}
