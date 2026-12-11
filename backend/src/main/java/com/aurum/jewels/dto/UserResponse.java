package com.aurum.jewels.dto;

import com.aurum.jewels.model.Role;
import com.aurum.jewels.model.User;

/** What we send back about a user. Never includes the password. */
public record UserResponse(Long id, String name, String email, Role role) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole());
    }
}
