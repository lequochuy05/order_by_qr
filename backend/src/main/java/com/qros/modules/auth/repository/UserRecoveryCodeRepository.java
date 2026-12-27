package com.qros.modules.auth.repository;

import com.qros.modules.auth.model.UserRecoveryCode;
import jakarta.persistence.LockModeType;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRecoveryCodeRepository extends JpaRepository<UserRecoveryCode, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT rc FROM UserRecoveryCode rc WHERE rc.user.id = :userId AND rc.used = false ORDER BY rc.id")
    List<UserRecoveryCode> findActiveByUserIdForUpdate(@Param("userId") Long userId);

    long countByUserIdAndUsedFalse(Long userId);

    @Modifying
    @Query("UPDATE UserRecoveryCode rc SET rc.isDeleted = true, rc.version = rc.version + 1 "
            + "WHERE rc.user.id = :userId AND rc.isDeleted = false")
    int softDeleteAllByUserId(@Param("userId") Long userId);
}
