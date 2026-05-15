package com.ecommerce.repository;

import com.ecommerce.model.Order;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class OrderRepository {

    @Autowired
    private JdbcTemplate jdbc;

    public void save(Order order) {
        // Insert into orders table
        jdbc.update(
            "INSERT INTO orders (order_id, first_name, last_name, email, phone, address, city, state, pincode, payment_method, subtotal, shipping, tax, total, status) " +
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            order.getOrderId(),
            order.getFirstName(), order.getLastName(),
            order.getEmail(), order.getPhone(),
            order.getAddress(), order.getCity(), order.getState(), order.getPincode(),
            order.getPaymentMethod(),
            order.getSubtotal(), order.getShipping(), order.getTax(), order.getTotal(),
            order.getStatus()
        );

        // Insert each order item
        if (order.getItems() != null) {
            for (Order.OrderItem item : order.getItems()) {
                jdbc.update(
                    "INSERT INTO order_items (order_id, product_id, name, price, qty, image) VALUES (?, ?, ?, ?, ?, ?)",
                    order.getOrderId(),
                    item.getProductId(), item.getName(),
                    item.getPrice(), item.getQty(), item.getImage()
                );
            }
        }
    }

    public List<Order> findAll() {
        return jdbc.query(
            "SELECT * FROM orders ORDER BY created_at DESC",
            (rs, row) -> {
                Order o = new Order();
                o.setOrderId(rs.getString("order_id"));
                o.setFirstName(rs.getString("first_name"));
                o.setLastName(rs.getString("last_name"));
                o.setEmail(rs.getString("email"));
                o.setTotal(rs.getDouble("total"));
                o.setStatus(rs.getString("status"));
                return o;
            }
        );
    }
}
