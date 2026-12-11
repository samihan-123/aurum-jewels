package com.aurum.jewels.controller;

import com.aurum.jewels.dto.MetalRateRequest;
import com.aurum.jewels.model.MetalRate;
import com.aurum.jewels.service.MetalRateService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * GET /api/rates        -> today's rates (shown in the site header)
 * PUT /api/rates/{id}   -> change a rate (admin only, from Milestone 2)
 */
@RestController
@RequestMapping("/api/rates")
public class MetalRateController {

    private final MetalRateService metalRateService;

    public MetalRateController(MetalRateService metalRateService) {
        this.metalRateService = metalRateService;
    }

    @GetMapping
    public List<MetalRate> getRates() {
        return metalRateService.getAllRates();
    }

    @PutMapping("/{id}")
    public MetalRate updateRate(@PathVariable Long id, @Valid @RequestBody MetalRateRequest request) {
        return metalRateService.updateRate(id, request);
    }
}
