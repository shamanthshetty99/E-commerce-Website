package com.ecommerce.repository;

import com.ecommerce.model.Product;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class ProductRepository {

    @Autowired
    private JdbcTemplate jdbc;

    private final RowMapper<Product> mapper = (rs, row) -> {
        Product p = new Product();
        p.setId(rs.getInt("id"));
        p.setName(rs.getString("name"));
        p.setCategory(rs.getString("category"));
        p.setPrice(rs.getDouble("price"));
        double op = rs.getDouble("old_price");
        p.setOldPrice(rs.wasNull() ? null : op);
        p.setRating(rs.getDouble("rating"));
        p.setReviews(rs.getInt("reviews"));
        p.setDescription(rs.getString("description"));
        p.setImage(rs.getString("image"));
        p.setBadge(rs.getString("badge"));
        p.setInStock(rs.getBoolean("in_stock"));
        return p;
    };

    public List<Product> findAll() {
        return jdbc.query("SELECT * FROM products ORDER BY id", mapper);
    }

    public Product findById(int id) {
        List<Product> r = jdbc.query("SELECT * FROM products WHERE id = ?", mapper, id);
        return r.isEmpty() ? null : r.get(0);
    }

    public List<Product> findByCategory(String category) {
        return jdbc.query("SELECT * FROM products WHERE category = ? ORDER BY id", mapper, category);
    }

    public List<Product> search(String q) {
        String like = "%" + q.toLowerCase() + "%";
        return jdbc.query(
            "SELECT * FROM products WHERE LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(category) LIKE ?",
            mapper, like, like, like
        );
    }

    public List<String> findCategories() {
        return jdbc.queryForList(
            "SELECT DISTINCT category FROM products ORDER BY category", String.class
        );
    }
}
