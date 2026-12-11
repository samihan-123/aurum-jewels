package com.aurum.jewels.controller;

import com.aurum.jewels.dto.AuthResponse;
import com.aurum.jewels.dto.LoginRequest;
import com.aurum.jewels.dto.RegisterRequest;
import com.aurum.jewels.dto.UserResponse;
import com.aurum.jewels.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/**
 * POST /api/auth/register  -> create an account, returns a token
 * POST /api/auth/login     -> returns a token
 * GET  /api/auth/me        -> who am I? (needs a token)
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    // @AuthenticationPrincipal = the user that JwtAuthFilter found from the token
    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal UserDetails principal) {
        return authService.getCurrentUser(principal.getUsername());
    }
}
