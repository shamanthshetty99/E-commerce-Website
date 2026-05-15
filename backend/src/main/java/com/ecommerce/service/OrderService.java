package com.ecommerce.service;

import com.ecommerce.model.Order;
import com.ecommerce.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class OrderService {

    @Autowired
    private OrderRepository repo;

    public Order placeOrder(Order order) {
        // Generate unique order ID
        String orderId = "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        order.setOrderId(orderId);
        order.setStatus("CONFIRMED");

        // Recalculate totals server-side (don't trust client)
        if (order.getItems() != null) {
            double subtotal = order.getItems().stream()
                .mapToDouble(i -> i.getPrice() * i.getQty())
                .sum();
            double shipping = subtotal > 4150 ? 0 : 498.57; // ~$5.99 in INR
            double tax      = subtotal * 0.18;
            double total    = subtotal + shipping + tax;

            order.setSubtotal(Math.round(subtotal * 100.0) / 100.0);
            order.setShipping(Math.round(shipping * 100.0) / 100.0);
            order.setTax(Math.round(tax * 100.0) / 100.0);
            order.setTotal(Math.round(total * 100.0) / 100.0);
        }

        repo.save(order);
        return order;
    }
}
