package com.ecommerce.model;

import java.util.List;

public class Order {
    private String orderId;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private String paymentMethod;
    private List<OrderItem> items;
    private double subtotal;
    private double shipping;
    private double tax;
    private double total;
    private String status;

    public static class OrderItem {
        private int productId;
        private String name;
        private double price;
        private int qty;
        private String image;

        public int getProductId()          { return productId; }
        public void setProductId(int id)   { this.productId = id; }
        public String getName()            { return name; }
        public void setName(String n)      { this.name = n; }
        public double getPrice()           { return price; }
        public void setPrice(double p)     { this.price = p; }
        public int getQty()                { return qty; }
        public void setQty(int q)          { this.qty = q; }
        public String getImage()           { return image; }
        public void setImage(String img)   { this.image = img; }
    }

    // Getters & Setters
    public String getOrderId()                  { return orderId; }
    public void setOrderId(String id)           { this.orderId = id; }
    public String getFirstName()                { return firstName; }
    public void setFirstName(String n)          { this.firstName = n; }
    public String getLastName()                 { return lastName; }
    public void setLastName(String n)           { this.lastName = n; }
    public String getEmail()                    { return email; }
    public void setEmail(String e)              { this.email = e; }
    public String getPhone()                    { return phone; }
    public void setPhone(String p)              { this.phone = p; }
    public String getAddress()                  { return address; }
    public void setAddress(String a)            { this.address = a; }
    public String getCity()                     { return city; }
    public void setCity(String c)               { this.city = c; }
    public String getState()                    { return state; }
    public void setState(String s)              { this.state = s; }
    public String getPincode()                  { return pincode; }
    public void setPincode(String p)            { this.pincode = p; }
    public String getPaymentMethod()            { return paymentMethod; }
    public void setPaymentMethod(String pm)     { this.paymentMethod = pm; }
    public List<OrderItem> getItems()           { return items; }
    public void setItems(List<OrderItem> items) { this.items = items; }
    public double getSubtotal()                 { return subtotal; }
    public void setSubtotal(double s)           { this.subtotal = s; }
    public double getShipping()                 { return shipping; }
    public void setShipping(double s)           { this.shipping = s; }
    public double getTax()                      { return tax; }
    public void setTax(double t)                { this.tax = t; }
    public double getTotal()                    { return total; }
    public void setTotal(double t)              { this.total = t; }
    public String getStatus()                   { return status; }
    public void setStatus(String s)             { this.status = s; }
}
