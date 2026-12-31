package com.qros.modules.user.service;

import com.qros.modules.user.repository.UserRepository;
import com.qros.shared.security.UserTokenVersionLookup;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Direct PostgreSQL lookup for user token_version, intentionally bypassing USER_AUTH cache.
 */
@Service
@RequiredArgsConstructor
public class UserTokenVersionLookupImpl implements UserTokenVersionLookup {

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public Optional<Long> findTokenVersionByUserId(Long userId) {
        if (userId == null) {
            return Optional.empty();
        }
        return userRepository.findTokenVersionById(userId);
    }
}
