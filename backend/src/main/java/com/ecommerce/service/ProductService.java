package com.ecommerce.service;

import com.ecommerce.model.Product;
import com.ecommerce.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class ProductService {

    @Autowired
    private ProductRepository repo;

    public List<Product> getAll() {
        return repo.findAll();
    }

    public Product getById(int id) {
        Product p = repo.findById(id);
        if (p == null) throw new RuntimeException("Product not found: " + id);
        return p;
    }

    public List<String> getCategories() {
        return repo.findCategories();
    }

    /**
     * Central method: filter by category + search, then sort.
     */
    public List<Product> getFiltered(String category, String search, String sort) {
        List<Product> list;

        // Search takes priority over category filter
        if (search != null && !search.isBlank()) {
            list = repo.search(search.trim());
            // Then further filter by category if not "All"
            if (category != null && !category.equalsIgnoreCase("all")) {
                String cat = category;
                list = list.stream()
                           .filter(p -> p.getCategory().equalsIgnoreCase(cat))
                           .toList();
            }
        } else if (category != null && !category.equalsIgnoreCase("all")) {
            list = repo.findByCategory(category);
        } else {
            list = repo.findAll();
        }

        // Apply sort
        if (sort != null) {
            list = switch (sort) {
                case "price-asc"  -> list.stream().sorted(Comparator.comparingDouble(Product::getPrice)).toList();
                case "price-desc" -> list.stream().sorted(Comparator.comparingDouble(Product::getPrice).reversed()).toList();
                case "rating"     -> list.stream().sorted(Comparator.comparingDouble(Product::getRating).reversed()).toList();
                case "name"       -> list.stream().sorted(Comparator.comparing(p -> p.getName().toLowerCase())).toList();
                default           -> list;
            };
        }

        return list;
    }
}
