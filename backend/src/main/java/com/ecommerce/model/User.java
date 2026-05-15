package com.ecommerce.model;

public class User {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String passwordHash;   // BCrypt hash — never stored in plain text
    private String provider;       // "email" | "google"
    private String googleId;
    private String avatar;
    private String createdAt;

    public User() {}

    // ── Getters & Setters ──
    public Long getId()                     { return id; }
    public void setId(Long id)              { this.id = id; }
    public String getFirstName()            { return firstName; }
    public void setFirstName(String n)      { this.firstName = n; }
    public String getLastName()             { return lastName; }
    public void setLastName(String n)       { this.lastName = n; }
    public String getEmail()                { return email; }
    public void setEmail(String e)          { this.email = e; }
    public String getPasswordHash()         { return passwordHash; }
    public void setPasswordHash(String h)   { this.passwordHash = h; }
    public String getProvider()             { return provider; }
    public void setProvider(String p)       { this.provider = p; }
    public String getGoogleId()             { return googleId; }
    public void setGoogleId(String g)       { this.googleId = g; }
    public String getAvatar()               { return avatar; }
    public void setAvatar(String a)         { this.avatar = a; }
    public String getCreatedAt()            { return createdAt; }
    public void setCreatedAt(String c)      { this.createdAt = c; }

    /** Safe view — no password hash returned to client */
    public UserResponse toResponse() {
        UserResponse r = new UserResponse();
        r.setId(this.id);
        r.setFirstName(this.firstName);
        r.setLastName(this.lastName);
        r.setEmail(this.email);
        r.setProvider(this.provider);
        r.setAvatar(this.avatar);
        return r;
    }

    public static class UserResponse {
        private Long id;
        private String firstName;
        private String lastName;
        private String email;
        private String provider;
        private String avatar;

        public Long getId()             { return id; }
        public void setId(Long id)      { this.id = id; }
        public String getFirstName()    { return firstName; }
        public void setFirstName(String n) { this.firstName = n; }
        public String getLastName()     { return lastName; }
        public void setLastName(String n)  { this.lastName = n; }
        public String getEmail()        { return email; }
        public void setEmail(String e)  { this.email = e; }
        public String getProvider()     { return provider; }
        public void setProvider(String p)  { this.provider = p; }
        public String getAvatar()       { return avatar; }
        public void setAvatar(String a) { this.avatar = a; }
    }
}
