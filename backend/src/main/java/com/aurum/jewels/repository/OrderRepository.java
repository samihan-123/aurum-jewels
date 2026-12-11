package com.aurum.jewels.repository;

import com.aurum.jewels.model.Order;
import com.aurum.jewels.model.OrderStatus;
import com.aurum.jewels.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.Collection;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    /** "My orders", newest first, without unfinished checkouts */
    List<Order> findByUserAndStatusNotOrderByCreatedAtDesc(User user, OrderStatus status);

    /** The order must belong to this user */
    Optional<Order> findByIdAndUser(Long id, User user);

    // ---------- Admin dashboard ----------
    List<Order> findByStatusNotOrderByCreatedAtDesc(OrderStatus status);

    List<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status);

    long countByStatus(OrderStatus status);

    long countByStatusNot(OrderStatus status);

    /** COALESCE turns "no rows" (null) into 0 */
    @Query("SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.status IN :statuses")
    BigDecimal sumTotalByStatusIn(@Param("statuses") Collection<OrderStatus> statuses);
}
