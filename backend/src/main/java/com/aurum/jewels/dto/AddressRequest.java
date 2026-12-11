package com.aurum.jewels.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Delivery address sent with checkout. Indian phone and PIN code formats. */
public record AddressRequest(
        @NotBlank(message = "Enter the full name")
        @Size(max = 80)
        String fullName,

        @NotBlank(message = "Enter a phone number")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a 10-digit mobile number")
        String phone,

        @NotBlank(message = "Enter the house number and street")
        @Size(max = 120)
        String line1,

        @Size(max = 120)
        String line2,

        @NotBlank(message = "Enter the city")
        @Size(max = 60)
        String city,

        @NotBlank(message = "Choose the state")
        @Size(max = 60)
        String state,

        @NotBlank(message = "Enter the PIN code")
        @Pattern(regexp = "^\\d{6}$", message = "Enter a 6-digit PIN code")
        String pincode
) {}
