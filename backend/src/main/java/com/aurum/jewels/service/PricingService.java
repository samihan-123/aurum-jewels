package com.aurum.jewels.service;

import com.aurum.jewels.dto.PriceBreakdown;
import com.aurum.jewels.exception.ResourceNotFoundException;
import com.aurum.jewels.model.MetalRate;
import com.aurum.jewels.model.Product;
import com.aurum.jewels.repository.MetalRateRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Calculates a product's price the way Indian jewellers do:
 *
 *   metal value = weight (grams) x today's rate per gram
 *   subtotal    = metal value + making charges
 *   GST         = 3% of subtotal
 *   total       = subtotal + GST
 *
 * We use BigDecimal (not double) for money, because double gives
 * rounding errors like 0.1 + 0.2 = 0.30000000000000004.
 */
@Service
public class PricingService {

    private final MetalRateRepository metalRateRepository;
    private final BigDecimal gstPercent;

    public PricingService(MetalRateRepository metalRateRepository,
                          @Value("${app.pricing.gst-percent}") BigDecimal gstPercent) {
        this.metalRateRepository = metalRateRepository;
        this.gstPercent = gstPercent;
    }

    public PriceBreakdown calculate(Product product) {
        MetalRate rate = metalRateRepository
                .findByMetalAndPurity(product.getMetal(), product.getPurity())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No rate set for " + product.getMetal() + " " + product.getPurity()));

        BigDecimal metalValue = product.getWeightGrams()
                .multiply(rate.getRatePerGram())
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal subtotal = metalValue.add(product.getMakingCharges());

        BigDecimal gst = subtotal
                .multiply(gstPercent)
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        BigDecimal total = subtotal.add(gst).setScale(0, RoundingMode.HALF_UP);

        return new PriceBreakdown(rate.getRatePerGram(), metalValue,
                product.getMakingCharges(), gst, total);
    }
}
