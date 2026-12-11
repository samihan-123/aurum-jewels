package com.aurum.jewels.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Today's price per gram for one metal + purity, e.g. GOLD 22K = 7200.00.
 * The admin updates these, and every product price changes automatically.
 */
@Entity
@Table(name = "metal_rates",
       uniqueConstraints = @UniqueConstraint(columnNames = {"metal", "purity"}))
public class MetalRate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Metal metal;

    @Column(nullable = false)
    private String purity;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal ratePerGram;

    private LocalDateTime updatedAt;

    public MetalRate() {}

    public MetalRate(Metal metal, String purity, BigDecimal ratePerGram) {
        this.metal = metal;
        this.purity = purity;
        this.ratePerGram = ratePerGram;
    }

    @PrePersist
    @PreUpdate
    void touch() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }

    public Metal getMetal() { return metal; }
    public void setMetal(Metal metal) { this.metal = metal; }

    public String getPurity() { return purity; }
    public void setPurity(String purity) { this.purity = purity; }

    public BigDecimal getRatePerGram() { return ratePerGram; }
    public void setRatePerGram(BigDecimal ratePerGram) { this.ratePerGram = ratePerGram; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
