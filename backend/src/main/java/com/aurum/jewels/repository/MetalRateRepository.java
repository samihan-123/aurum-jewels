package com.aurum.jewels.repository;

import com.aurum.jewels.model.Metal;
import com.aurum.jewels.model.MetalRate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MetalRateRepository extends JpaRepository<MetalRate, Long> {

    // Spring Data builds the SQL from the method name
    Optional<MetalRate> findByMetalAndPurity(Metal metal, String purity);
}
