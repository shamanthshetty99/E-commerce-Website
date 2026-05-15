package com.ecommerce.model;

public class Product {
    private int id;
    private String name;
    private String category;
    private double price;
    private Double oldPrice;
    private double rating;
    private int reviews;
    private String description;
    private String image;
    private String badge;
    private boolean inStock;

    public Product() {}

    // Getters & Setters
    public int getId()                    { return id; }
    public void setId(int id)             { this.id = id; }
    public String getName()               { return name; }
    public void setName(String name)      { this.name = name; }
    public String getCategory()           { return category; }
    public void setCategory(String c)     { this.category = c; }
    public double getPrice()              { return price; }
    public void setPrice(double p)        { this.price = p; }
    public Double getOldPrice()           { return oldPrice; }
    public void setOldPrice(Double op)    { this.oldPrice = op; }
    public double getRating()             { return rating; }
    public void setRating(double r)       { this.rating = r; }
    public int getReviews()               { return reviews; }
    public void setReviews(int r)         { this.reviews = r; }
    public String getDescription()        { return description; }
    public void setDescription(String d)  { this.description = d; }
    public String getImage()              { return image; }
    public void setImage(String img)      { this.image = img; }
    public String getBadge()              { return badge; }
    public void setBadge(String b)        { this.badge = b; }
    public boolean isInStock()            { return inStock; }
    public void setInStock(boolean s)     { this.inStock = s; }
}
