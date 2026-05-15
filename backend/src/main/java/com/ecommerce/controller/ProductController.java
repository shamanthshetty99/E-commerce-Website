package com.ecommerce.controller;

import com.ecommerce.model.Product;
import com.ecommerce.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductService service;

    /**
     * GET /api/products
     * Optional params: category, search, sort
     * e.g. /api/products?category=Kitchen&sort=price-asc&search=mug
     */
    @GetMapping
    public List<Product> getProducts(
            @RequestParam(required = false, defaultValue = "All") String category,
            @RequestParam(required = false, defaultValue = "")    String search,
            @RequestParam(required = false, defaultValue = "")    String sort) {
        return service.getFiltered(category, search, sort);
    }

    /**
     * GET /api/products/{id}
     */
    @GetMapping("/{id}")
    public Product getProduct(@PathVariable int id) {
        return service.getById(id);
    }

    /**
     * GET /api/products/categories
     */
    @GetMapping("/categories")
    public List<String> getCategories() {
        return service.getCategories();
    }

    /**
     * POST /api/products/promo   body: { "code": "MAISON10" }
     */
    @PostMapping("/promo")
    public Map<String, Object> applyPromo(@RequestBody Map<String, String> body) {
        String code = body.getOrDefault("code", "").toUpperCase().trim();
        return switch (code) {
            case "MAISON10" -> Map.of("valid", true,  "discount", 10, "message", "10% discount applied!");
            case "SAVE20"   -> Map.of("valid", true,  "discount", 20, "message", "20% discount applied!");
            case "FREESHIP" -> Map.of("valid", true,  "discount",  0, "message", "Free shipping applied!", "freeShip", true);
            default         -> Map.of("valid", false, "discount",  0, "message", "Invalid promo code.");
        };
    }
}
