package com.ecommerce.controller;

import com.ecommerce.model.User;
import com.ecommerce.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * AuthController — REST endpoints for authentication
 *
 * POST /api/auth/signup   — register with email + password
 * POST /api/auth/signin   — sign in with email + password
 * POST /api/auth/google   — sign in / register via Google OAuth
 * POST /api/auth/signout  — invalidate session (stateless demo)
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    /** POST /api/auth/signup */
    @PostMapping("/signup")
    public ResponseEntity<?> signUp(@RequestBody Map<String, String> body) {
        try {
            User.UserResponse user = authService.signUp(body);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Account created successfully",
                "user",    user
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Sign up failed. Please try again."));
        }
    }

    /** POST /api/auth/signin */
    @PostMapping("/signin")
    public ResponseEntity<?> signIn(@RequestBody Map<String, String> body) {
        try {
            User.UserResponse user = authService.signIn(body);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Signed in successfully",
                "user",    user
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Sign in failed. Please try again."));
        }
    }

    /** POST /api/auth/google — Google OAuth token exchange */
    @PostMapping("/google")
    public ResponseEntity<?> googleAuth(@RequestBody Map<String, String> body) {
        try {
            User.UserResponse user = authService.googleAuth(body);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Signed in with Google",
                "user",    user
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Google sign in failed."));
        }
    }

    /** POST /api/auth/signout — stateless: client clears session */
    @PostMapping("/signout")
    public ResponseEntity<?> signOut() {
        return ResponseEntity.ok(Map.of("success", true, "message", "Signed out"));
    }
}
