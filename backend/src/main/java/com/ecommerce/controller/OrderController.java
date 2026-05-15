package com.ecommerce.controller;

import com.ecommerce.model.Order;
import com.ecommerce.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    /**
     * POST /api/orders
     * Body: full Order JSON from frontend checkout form
     */
    @PostMapping
    public ResponseEntity<?> placeOrder(@RequestBody Order order) {
        // Basic validation
        if (order.getFirstName() == null || order.getFirstName().isBlank() ||
            order.getEmail()     == null || order.getEmail().isBlank()     ||
            order.getAddress()   == null || order.getAddress().isBlank()) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Missing required fields: firstName, email, address"));
        }

        Order saved = orderService.placeOrder(order);
        return ResponseEntity.ok(Map.of(
            "success",  true,
            "orderId",  saved.getOrderId(),
            "total",    saved.getTotal(),
            "status",   saved.getStatus(),
            "message",  "Order confirmed! Thank you for your purchase."
        ));
    }
}
