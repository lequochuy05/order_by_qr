package com.qros.modules.user.service;

import com.qros.modules.user.model.User;
import com.qros.modules.user.repository.UserRepository;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;

/**
 * Module-boundary lookup facade for user entities consumed by other modules.
 */
@Service
@RequiredArgsConstructor
public class UserLookupService {

    private final UserRepository userRepository;

    public Optional<User> findByEmailIgnoreCase(String email) {
        return userRepository.findByEmailIgnoreCase(email);
    }

    public Optional<User> findById(@NonNull Long id) {
        return userRepository.findById(id);
    }

    public Optional<User> findByPhone(String phone) {
        return userRepository.findByPhone(phone);
    }

    public Optional<Long> findTokenVersionById(@NonNull Long id) {
        return userRepository.findTokenVersionById(id);
    }

    public long incrementTokenVersionAndGet(@NonNull Long id) {
        return userRepository
                .incrementTokenVersionAndGet(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
    }

    public User save(@NonNull User user) {
        return userRepository.save(user);
    }

    public User saveAndFlush(@NonNull User user) {
        return userRepository.saveAndFlush(user);
    }
}
