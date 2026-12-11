package com.aurum.jewels.repository;

import com.aurum.jewels.model.Category;
import com.aurum.jewels.model.Metal;
import com.aurum.jewels.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    /**
     * Filters are optional: if a parameter is null, that condition is skipped.
     */
    @Query("""
            SELECT p FROM Product p
            WHERE (:category IS NULL OR p.category = :category)
              AND (:metal IS NULL OR p.metal = :metal)
              AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    List<Product> search(@Param("category") Category category,
                         @Param("metal") Metal metal,
                         @Param("search") String search);

    /** Admin overview: products with this many or fewer left */
    long countByStockLessThanEqual(Integer stock);
}
