package com.aurum.jewels.controller;

import com.aurum.jewels.dto.ProductRequest;
import com.aurum.jewels.dto.ProductResponse;
import com.aurum.jewels.model.Category;
import com.aurum.jewels.model.Metal;
import com.aurum.jewels.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST endpoints for products.
 *
 * GET    /api/products?category=RINGS&metal=GOLD&search=ring&sort=price_asc
 * GET    /api/products/{id}
 * POST   /api/products          (admin only, from Milestone 2)
 * PUT    /api/products/{id}     (admin only, from Milestone 2)
 * DELETE /api/products/{id}     (admin only, from Milestone 2)
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public List<ProductResponse> getProducts(
            @RequestParam(required = false) Category category,
            @RequestParam(required = false) Metal metal,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String sort) {
        return productService.getProducts(category, metal, search, sort);
    }

    @GetMapping("/{id}")
    public ProductResponse getProduct(@PathVariable Long id) {
        return productService.getProduct(id);
    }

    @PostMapping
    public ResponseEntity<ProductResponse> createProduct(@Valid @RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createProduct(request));
    }

    @PutMapping("/{id}")
    public ProductResponse updateProduct(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return productService.updateProduct(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }
}
