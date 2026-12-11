package com.aurum.jewels.dto;

/** Sent back after sign up or login: the token plus who you are. */
public record AuthResponse(String token, UserResponse user) {}
