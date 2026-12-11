package com.aurum.jewels.config;

import com.aurum.jewels.model.Category;
import com.aurum.jewels.model.Metal;
import com.aurum.jewels.model.MetalRate;
import com.aurum.jewels.model.Product;
import com.aurum.jewels.model.Role;
import com.aurum.jewels.model.User;
import com.aurum.jewels.repository.MetalRateRepository;
import com.aurum.jewels.repository.ProductRepository;
import com.aurum.jewels.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/**
 * Fills the database with sample rates and products the first time the app starts
 * (only when the tables are empty). The rates are sample values, not live market rates.
 * It also creates the first ADMIN account, because nobody can sign up as an admin.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final MetalRateRepository rateRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public DataSeeder(MetalRateRepository rateRepository, ProductRepository productRepository,
                      UserRepository userRepository, PasswordEncoder passwordEncoder,
                      @Value("${app.admin.email}") String adminEmail,
                      @Value("${app.admin.password}") String adminPassword) {
        this.rateRepository = rateRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail.toLowerCase();
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmail(adminEmail)) {
            User admin = new User();
            admin.setName("Store Admin");
            admin.setEmail(adminEmail);
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
        }

        if (rateRepository.count() == 0) {
            rateRepository.saveAll(List.of(
                    new MetalRate(Metal.GOLD, "22K", new BigDecimal("7200")),
                    new MetalRate(Metal.GOLD, "18K", new BigDecimal("5900")),
                    new MetalRate(Metal.WHITE_GOLD, "18K", new BigDecimal("6000")),
                    new MetalRate(Metal.ROSE_GOLD, "18K", new BigDecimal("5950")),
                    new MetalRate(Metal.SILVER, "925", new BigDecimal("95"))
            ));
        }

        if (productRepository.count() == 0) {
            productRepository.saveAll(List.of(
                    product("Classic Gold Ring", Category.RINGS, Metal.GOLD, "22K", "3.200", "1500", "Gold+Ring"),
                    product("Diamond Solitaire Ring", Category.RINGS, Metal.WHITE_GOLD, "18K", "3.800", "35000", "Diamond+Ring"),
                    product("Silver Band Ring", Category.RINGS, Metal.SILVER, "925", "6.000", "800", "Silver+Ring"),
                    product("Temple Gold Necklace", Category.NECKLACES, Metal.GOLD, "22K", "28.500", "12000", "Temple+Necklace"),
                    product("Pearl Choker", Category.NECKLACES, Metal.SILVER, "925", "22.000", "4500", "Pearl+Choker"),
                    product("Gold Chain 20 inch", Category.NECKLACES, Metal.GOLD, "22K", "8.000", "2500", "Gold+Chain"),
                    product("Jhumka Earrings", Category.EARRINGS, Metal.GOLD, "22K", "5.400", "3500", "Jhumka"),
                    product("Diamond Studs", Category.EARRINGS, Metal.WHITE_GOLD, "18K", "2.100", "22000", "Diamond+Studs"),
                    product("Silver Hoops", Category.EARRINGS, Metal.SILVER, "925", "7.500", "600", "Silver+Hoops"),
                    product("Gold Bangle Pair", Category.BANGLES, Metal.GOLD, "22K", "18.000", "6500", "Gold+Bangles"),
                    product("Silver Kada", Category.BANGLES, Metal.SILVER, "925", "35.000", "1800", "Silver+Kada"),
                    product("Rose Gold Bracelet", Category.BANGLES, Metal.ROSE_GOLD, "18K", "6.200", "4200", "Rose+Gold+Bracelet")
            ));
        }
    }

    private Product product(String name, Category category, Metal metal, String purity,
                            String weight, String making, String imageText) {
        Product p = new Product();
        p.setName(name);
        p.setDescription("Beautiful " + name.toLowerCase() + " crafted in " + purity + " "
                + metal.name().toLowerCase().replace('_', ' ') + ".");
        p.setCategory(category);
        p.setMetal(metal);
        p.setPurity(purity);
        p.setWeightGrams(new BigDecimal(weight));
        p.setMakingCharges(new BigDecimal(making));
        p.setImageUrl("https://placehold.co/600x600/f5e6c8/8a6d3b?text=" + imageText);
        p.setStock(10);
        return p;
    }
}
