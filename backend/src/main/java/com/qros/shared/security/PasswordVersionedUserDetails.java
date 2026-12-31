package com.qros.shared.security;

import java.time.LocalDateTime;

public interface PasswordVersionedUserDetails {

    LocalDateTime getPasswordChangedAt();

    default Long getUserId() {
        return null;
    }

    default boolean isMustChangePassword() {
        return false;
    }
}
