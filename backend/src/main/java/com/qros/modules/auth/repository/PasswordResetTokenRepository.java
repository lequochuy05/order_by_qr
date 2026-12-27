package com.qros.modules.auth.repository;

import com.qros.modules.auth.model.PasswordResetToken;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM PasswordResetToken t WHERE t.token = :token")
    Optional<PasswordResetToken> findByTokenForUpdate(@Param("token") String token);

    @Modifying
    @Query("""
                        UPDATE PasswordResetToken t
                        SET t.used = true
                        WHERE t.user.id = :userId AND t.used = false
                        """)
    void markAllActiveTokensUsedByUserId(@Param("userId") Long userId);
}
