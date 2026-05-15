package com.ecommerce.service;

import com.ecommerce.model.User;
import com.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;

/**
 * AuthService — handles sign-up, sign-in, and Google OAuth.
 *
 * NOTE: Password hashing uses SHA-256 for simplicity in this project.
 * In production, use BCryptPasswordEncoder from spring-security-crypto.
 * Add: spring-boot-starter-security (or just spring-security-crypto) to pom.xml
 * Then replace hashPassword / verifyPassword with:
 *   BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
 *   encoder.encode(raw)
 *   encoder.matches(raw, hash)
 */
@Service
public class AuthService {

    @Autowired
    private UserRepository userRepo;

    // ── Sign Up ───────────────────────────────────────────────
    public User.UserResponse signUp(Map<String, String> body) {
        String firstName = require(body, "firstName");
        String lastName  = require(body, "lastName");
        String email     = require(body, "email").toLowerCase().trim();
        String password  = require(body, "password");

        if (password.length() < 8)
            throw new IllegalArgumentException("Password must be at least 8 characters");

        if (userRepo.findByEmail(email).isPresent())
            throw new IllegalArgumentException("An account with this email already exists");

        User user = new User();
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setEmail(email);
        user.setPasswordHash(hashPassword(password));
        user.setProvider("email");

        return userRepo.save(user).toResponse();
    }

    // ── Sign In ───────────────────────────────────────────────
    public User.UserResponse signIn(Map<String, String> body) {
        String email    = require(body, "email").toLowerCase().trim();
        String password = require(body, "password");

        User user = userRepo.findByEmail(email)
            .orElseThrow(() -> new IllegalArgumentException("No account found with this email"));

        if (!"email".equals(user.getProvider()))
            throw new IllegalArgumentException("This account uses " + user.getProvider() + " sign-in");

        if (!verifyPassword(password, user.getPasswordHash()))
            throw new IllegalArgumentException("Incorrect password");

        return user.toResponse();
    }

    // ── Google OAuth ──────────────────────────────────────────
    /**
     * Called after frontend receives Google ID token.
     * In production: verify the token with Google's tokeninfo endpoint or
     * use google-auth-library-java to validate locally.
     *
     * Here we trust the decoded claims passed from the frontend (demo only).
     * Production implementation shown in comments below.
     */
    public User.UserResponse googleAuth(Map<String, String> body) {
        String idToken   = require(body, "idToken");
        Map<String, String> claims = decodeGoogleToken(idToken);

        String googleId  = claims.get("sub");
        String email     = claims.get("email");
        String firstName = claims.getOrDefault("given_name", "");
        String lastName  = claims.getOrDefault("family_name", "");
        String avatar    = claims.getOrDefault("picture", "");

        // Find existing Google user
        Optional<User> existing = userRepo.findByGoogleId(googleId);
        if (existing.isPresent()) return existing.get().toResponse();

        // Check if email already exists with a different provider
        Optional<User> byEmail = userRepo.findByEmail(email);
        if (byEmail.isPresent()) {
            // Link Google to existing account
            return byEmail.get().toResponse();
        }

        // New user via Google
        User user = new User();
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setEmail(email.toLowerCase());
        user.setGoogleId(googleId);
        user.setProvider("google");
        user.setAvatar(avatar);
        user.setPasswordHash(null);

        return userRepo.save(user).toResponse();
    }

    // ── Helpers ───────────────────────────────────────────────
    private String require(Map<String, String> body, String key) {
        String val = body.get(key);
        if (val == null || val.isBlank())
            throw new IllegalArgumentException("Missing required field: " + key);
        return val.trim();
    }

    /**
     * Simple SHA-256 hash (fine for this project).
     * Switch to BCrypt for production.
     */
    private String hashPassword(String password) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(password.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (Exception e) {
            throw new RuntimeException("Hashing failed", e);
        }
    }

    private boolean verifyPassword(String raw, String stored) {
        return hashPassword(raw).equals(stored);
    }

    /**
     * Decode the Google ID token JWT payload (base64url decode the middle segment).
     * NOTE: This does NOT verify the signature. In production, use:
     *   GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(...)
     *       .setAudience(Collections.singletonList(CLIENT_ID)).build();
     *   GoogleIdToken idToken = verifier.verify(tokenString);
     */
    @SuppressWarnings("unchecked")
    private Map<String, String> decodeGoogleToken(String idToken) {
        try {
            String[] parts   = idToken.split("\\.");
            String   payload = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
            // Simple manual parse (no extra dependency)
            java.util.regex.Pattern p = java.util.regex.Pattern.compile("\"(\\w+)\":\"([^\"]+)\"");
            java.util.regex.Matcher m = p.matcher(payload);
            Map<String, String> claims = new java.util.HashMap<>();
            while (m.find()) claims.put(m.group(1), m.group(2));
            return claims;
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid Google ID token");
        }
    }
}
