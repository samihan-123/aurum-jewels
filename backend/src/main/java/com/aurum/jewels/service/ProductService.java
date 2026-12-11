package com.aurum.jewels.service;

import com.aurum.jewels.dto.PriceBreakdown;
import com.aurum.jewels.dto.ProductRequest;
import com.aurum.jewels.dto.ProductResponse;
import com.aurum.jewels.exception.ResourceNotFoundException;
import com.aurum.jewels.model.Category;
import com.aurum.jewels.model.Metal;
import com.aurum.jewels.model.Product;
import com.aurum.jewels.exception.BadRequestException;
import com.aurum.jewels.repository.CartItemRepository;
import com.aurum.jewels.repository.MetalRateRepository;
import com.aurum.jewels.repository.OrderItemRepository;
import com.aurum.jewels.repository.ProductRepository;
import com.aurum.jewels.repository.WishlistItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

/**
 * Business logic for products. Controllers call this; this calls the repository.
 * Flow: Controller -> Service -> Repository -> Database
 */
@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final PricingService pricingService;
    private final CartItemRepository cartItemRepository;
    private final WishlistItemRepository wishlistItemRepository;
    private final OrderItemRepository orderItemRepository;
    private final MetalRateRepository metalRateRepository;

    // Constructor injection: Spring passes in the beans automatically
    public ProductService(ProductRepository productRepository, PricingService pricingService,
                          CartItemRepository cartItemRepository, WishlistItemRepository wishlistItemRepository,
                          OrderItemRepository orderItemRepository, MetalRateRepository metalRateRepository) {
        this.productRepository = productRepository;
        this.pricingService = pricingService;
        this.cartItemRepository = cartItemRepository;
        this.wishlistItemRepository = wishlistItemRepository;
        this.orderItemRepository = orderItemRepository;
        this.metalRateRepository = metalRateRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getProducts(Category category, Metal metal, String search, String sort) {
        String searchTerm = (search == null || search.isBlank()) ? null : search.trim();

        List<ProductResponse> products = productRepository.search(category, metal, searchTerm)
                .stream()
                .map(this::toResponse)
                .toList();

        // Price is calculated (not a DB column), so we sort after calculating it
        if ("price_asc".equals(sort)) {
            return products.stream().sorted(Comparator.comparing(ProductResponse::price)).toList();
        }
        if ("price_desc".equals(sort)) {
            return products.stream().sorted(Comparator.comparing(ProductResponse::price).reversed()).toList();
        }
        return products;
    }

    @Transactional(readOnly = true)
    public ProductResponse getProduct(Long id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public ProductResponse createProduct(ProductRequest request) {
        Product product = new Product();
        copyFields(request, product);
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product product = findOrThrow(id);
        copyFields(request, product);
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = findOrThrow(id);
        // Remove it from everyone's bags and wishlists first,
        // otherwise the database refuses (those rows point to this product)
        cartItemRepository.deleteByProduct(product);
        wishlistItemRepository.deleteByProduct(product);
        orderItemRepository.unlinkProduct(product); // old orders keep their snapshot
        productRepository.delete(product);
    }

    // ---------- helpers ----------

    public Product findOrThrow(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id " + id));
    }

    private void copyFields(ProductRequest r, Product p) {
        // A product can only be priced if today's rate exists for its metal + purity.
        // Without this check, one bad product would break the whole catalogue.
        String purity = r.purity().trim().toUpperCase();
        if (metalRateRepository.findByMetalAndPurity(r.metal(), purity).isEmpty()) {
            throw new BadRequestException("There's no rate for " + r.metal() + " " + purity
                    + ". Pick a purity that has a rate on the Rates tab.");
        }
        p.setName(r.name().trim());
        p.setDescription(r.description());
        p.setCategory(r.category());
        p.setMetal(r.metal());
        p.setPurity(purity);
        p.setWeightGrams(r.weightGrams());
        p.setMakingCharges(r.makingCharges());
        p.setImageUrl(r.imageUrl());
        p.setStock(r.stock());
    }

    /** Also used by the cart, wishlist and order services. */
    public ProductResponse toResponse(Product p) {
        PriceBreakdown breakdown = pricingService.calculate(p);
        return new ProductResponse(
                p.getId(), p.getName(), p.getDescription(), p.getCategory(), p.getMetal(),
                p.getPurity(), p.getWeightGrams(), p.getImageUrl(), p.getStock(),
                breakdown.total(), breakdown);
    }
}
