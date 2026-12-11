package com.aurum.jewels.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Enter your name")
        @Size(max = 60, message = "Name can be up to 60 characters")
        String name,

        @NotBlank(message = "Enter your email")
        @Email(message = "Enter a valid email address")
        String email,

        // BCrypt only uses the first 72 bytes, so we cap the length there
        @NotBlank(message = "Enter a password")
        @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters")
        String password
) {}
