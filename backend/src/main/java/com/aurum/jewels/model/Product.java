package com.aurum.jewels.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * A jewellery item. Note there is NO price column:
 * price is calculated from weight x today's metal rate + making charges
 * (see PricingService), just like real jewellery shops do.
 */
@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Category category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Metal metal;

    /** e.g. "22K", "18K", "925" */
    @Column(nullable = false)
    private String purity;

    /** Weight of the metal in grams, e.g. 4.250 */
    @Column(nullable = false, precision = 10, scale = 3)
    private BigDecimal weightGrams;

    /** Fixed labour / design charge in rupees */
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal makingCharges;

    private String imageUrl;

    @Column(nullable = false)
    private Integer stock = 0;

    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    // ---------- Getters and setters ----------

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public Metal getMetal() { return metal; }
    public void setMetal(Metal metal) { this.metal = metal; }

    public String getPurity() { return purity; }
    public void setPurity(String purity) { this.purity = purity; }

    public BigDecimal getWeightGrams() { return weightGrams; }
    public void setWeightGrams(BigDecimal weightGrams) { this.weightGrams = weightGrams; }

    public BigDecimal getMakingCharges() { return makingCharges; }
    public void setMakingCharges(BigDecimal makingCharges) { this.makingCharges = makingCharges; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}
