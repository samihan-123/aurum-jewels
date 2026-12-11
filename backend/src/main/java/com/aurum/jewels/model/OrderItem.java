package com.aurum.jewels.model;

import jakarta.persistence.*;

import java.math.BigDecimal;

/**
 * One line of an order.
 *
 * IMPORTANT: we copy ("snapshot") the product's name, weight and prices here.
 * If the admin later renames the product, changes the gold rate or deletes the
 * product, old orders must still show exactly what the customer bought and paid.
 */
@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id")
    private Order order;

    /** Link to the live product. Becomes null if the product is deleted later. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    private Product product;

    // ---------- snapshot at the time of purchase ----------
    @Column(nullable = false)
    private String productName;

    @Enumerated(EnumType.STRING)
    private Category category;

    @Enumerated(EnumType.STRING)
    private Metal metal;

    private String purity;

    @Column(precision = 10, scale = 3)
    private BigDecimal weightGrams;

    private String imageUrl;

    @Column(precision = 12, scale = 2)
    private BigDecimal ratePerGram;

    @Column(precision = 12, scale = 2)
    private BigDecimal makingCharges;

    @Column(precision = 12, scale = 2)
    private BigDecimal gst;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal unitPrice;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal lineTotal;

    public Long getId() { return id; }

    public Order getOrder() { return order; }
    public void setOrder(Order order) { this.order = order; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public Metal getMetal() { return metal; }
    public void setMetal(Metal metal) { this.metal = metal; }

    public String getPurity() { return purity; }
    public void setPurity(String purity) { this.purity = purity; }

    public BigDecimal getWeightGrams() { return weightGrams; }
    public void setWeightGrams(BigDecimal weightGrams) { this.weightGrams = weightGrams; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public BigDecimal getRatePerGram() { return ratePerGram; }
    public void setRatePerGram(BigDecimal ratePerGram) { this.ratePerGram = ratePerGram; }

    public BigDecimal getMakingCharges() { return makingCharges; }
    public void setMakingCharges(BigDecimal makingCharges) { this.makingCharges = makingCharges; }

    public BigDecimal getGst() { return gst; }
    public void setGst(BigDecimal gst) { this.gst = gst; }

    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getLineTotal() { return lineTotal; }
    public void setLineTotal(BigDecimal lineTotal) { this.lineTotal = lineTotal; }
}
