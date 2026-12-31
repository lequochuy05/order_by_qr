package com.qros.shared.security;

import java.util.Optional;

/**
 * Direct database lookup for a user's current token_version (bypassing USER_AUTH cache).
 */
public interface UserTokenVersionLookup {
    Optional<Long> findTokenVersionByUserId(Long userId);
}
