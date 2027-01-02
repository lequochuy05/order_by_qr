package com.qros.modules.user.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.modules.user.dto.request.UpdateUserRequest;
import com.qros.modules.user.mapper.UserMapper;
import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserRole;
import com.qros.modules.user.model.enums.UserStatus;
import com.qros.modules.user.repository.UserRepository;
import com.qros.shared.event.DomainEvents.UserAuthChangeEvent;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;

class UserServiceTest {

    private static final List<UserRole> ADMIN_ROLES = List.of(UserRole.ADMIN, UserRole.MANAGER);

    private UserRepository userRepository;
    private UserAuthSessionPort userAuthSessionPort;
    private PasswordEncoder passwordEncoder;
    private ApplicationEventPublisher eventPublisher;
    private UserService userService;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        userAuthSessionPort = mock(UserAuthSessionPort.class);
        passwordEncoder = mock(PasswordEncoder.class);
        eventPublisher = mock(ApplicationEventPublisher.class);
        userService = new UserService(
                userRepository, passwordEncoder, eventPublisher, mock(UserMapper.class), userAuthSessionPort);
    }

    @Test
    void updateCannotDemoteLastActiveManager() {
        User manager = user(1L, "manager@example.com", UserRole.MANAGER, UserStatus.ACTIVE);
        UpdateUserRequest request =
                new UpdateUserRequest("Manager", manager.getEmail(), null, UserRole.STAFF, UserStatus.ACTIVE);
        when(userRepository.findByRoleInAndStatusForUpdate(ADMIN_ROLES, UserStatus.ACTIVE))
                .thenReturn(List.of(manager));
        when(userRepository.findById(manager.getId())).thenReturn(Optional.of(manager));

        assertThatThrownBy(() -> userService.update(manager.getId(), request))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> org.assertj.core.api.Assertions.assertThat(exception.getErrorCode())
                                .isEqualTo(ErrorCode.LAST_ACTIVE_MANAGER_REQUIRED));

        verify(userRepository, never()).save(manager);
    }

    @Test
    void updateCannotDeactivateLastActiveManager() {
        User manager = user(1L, "manager@example.com", UserRole.MANAGER, UserStatus.ACTIVE);
        UpdateUserRequest request =
                new UpdateUserRequest("Manager", manager.getEmail(), null, UserRole.MANAGER, UserStatus.INACTIVE);
        when(userRepository.findByRoleInAndStatusForUpdate(ADMIN_ROLES, UserStatus.ACTIVE))
                .thenReturn(List.of(manager));
        when(userRepository.findById(manager.getId())).thenReturn(Optional.of(manager));

        assertThatThrownBy(() -> userService.update(manager.getId(), request))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> org.assertj.core.api.Assertions.assertThat(exception.getErrorCode())
                                .isEqualTo(ErrorCode.LAST_ACTIVE_MANAGER_REQUIRED));

        verify(userRepository, never()).save(manager);
    }

    @Test
    void updateCanDemoteManagerWhenAnotherActiveManagerExists() {
        User manager = user(1L, "manager@example.com", UserRole.MANAGER, UserStatus.ACTIVE);
        User otherManager = user(2L, "other-manager@example.com", UserRole.MANAGER, UserStatus.ACTIVE);
        UpdateUserRequest request =
                new UpdateUserRequest("Manager", manager.getEmail(), null, UserRole.STAFF, UserStatus.ACTIVE);
        when(userRepository.findByRoleInAndStatusForUpdate(ADMIN_ROLES, UserStatus.ACTIVE))
                .thenReturn(List.of(manager, otherManager));
        when(userRepository.findById(manager.getId())).thenReturn(Optional.of(manager));

        userService.update(manager.getId(), request);

        verify(userRepository).save(manager);
    }

    @Test
    void deleteRejectsSelfDelete() {
        User manager = user(1L, "manager@example.com", UserRole.MANAGER, UserStatus.ACTIVE);
        when(userRepository.findByRoleInAndStatusForUpdate(ADMIN_ROLES, UserStatus.ACTIVE))
                .thenReturn(List.of(manager));
        when(userRepository.findByEmailIgnoreCase(manager.getEmail())).thenReturn(Optional.of(manager));
        when(userRepository.findById(manager.getId())).thenReturn(Optional.of(manager));

        assertThatThrownBy(() -> userService.delete(manager.getId(), manager.getEmail()))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> org.assertj.core.api.Assertions.assertThat(exception.getErrorCode())
                                .isEqualTo(ErrorCode.SELF_DELETE_NOT_ALLOWED));

        verify(userRepository, never()).delete(manager);
    }

    @Test
    void deleteRejectsLastActiveManager() {
        User actor = user(2L, "staff@example.com", UserRole.STAFF, UserStatus.ACTIVE);
        User manager = user(1L, "manager@example.com", UserRole.MANAGER, UserStatus.ACTIVE);
        when(userRepository.findByRoleInAndStatusForUpdate(ADMIN_ROLES, UserStatus.ACTIVE))
                .thenReturn(List.of(manager));
        when(userRepository.findByEmailIgnoreCase(actor.getEmail())).thenReturn(Optional.of(actor));
        when(userRepository.findById(manager.getId())).thenReturn(Optional.of(manager));

        assertThatThrownBy(() -> userService.delete(manager.getId(), actor.getEmail()))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        exception -> org.assertj.core.api.Assertions.assertThat(exception.getErrorCode())
                                .isEqualTo(ErrorCode.LAST_ACTIVE_MANAGER_REQUIRED));

        verify(userRepository, never()).delete(manager);
    }

    @Test
    void updateRevokesTokensWhenUserDeactivated() {
        User staff = user(5L, "staff@example.com", UserRole.STAFF, UserStatus.ACTIVE);
        UpdateUserRequest request =
                new UpdateUserRequest("Staff", staff.getEmail(), null, UserRole.STAFF, UserStatus.INACTIVE);
        when(userRepository.findById(staff.getId())).thenReturn(Optional.of(staff));

        userService.update(staff.getId(), request);

        verify(userRepository).incrementTokenVersionAndGet(staff.getId());
        verify(userAuthSessionPort).revokeUserTokens(staff.getId());
        verify(eventPublisher).publishEvent(new UserAuthChangeEvent(staff.getEmail(), null, true));
    }

    @Test
    void updateRevokesTokensAndDisconnectsWebSocketsWhenUserRoleChanged() {
        User staff = user(5L, "staff@example.com", UserRole.STAFF, UserStatus.ACTIVE);
        UpdateUserRequest request =
                new UpdateUserRequest("Staff", staff.getEmail(), null, UserRole.CHEF, UserStatus.ACTIVE);
        when(userRepository.findById(staff.getId())).thenReturn(Optional.of(staff));

        userService.update(staff.getId(), request);

        verify(userRepository).incrementTokenVersionAndGet(staff.getId());
        verify(userAuthSessionPort).revokeUserTokens(staff.getId());
        verify(eventPublisher).publishEvent(new UserAuthChangeEvent(staff.getEmail(), null, true));
    }

    @Test
    void updateDoesNotRevokeTokensOrDisconnectWebSocketsForProfileOnlyEdit() {
        User staff = user(5L, "staff@example.com", UserRole.STAFF, UserStatus.ACTIVE);
        UpdateUserRequest request = new UpdateUserRequest(
                "Staff Updated", staff.getEmail(), "0901234567", UserRole.STAFF, UserStatus.ACTIVE);
        when(userRepository.findById(staff.getId())).thenReturn(Optional.of(staff));

        userService.update(staff.getId(), request);

        verify(userRepository, never()).incrementTokenVersionAndGet(staff.getId());
        verify(userAuthSessionPort, never()).revokeUserTokens(staff.getId());
        verify(eventPublisher).publishEvent(new UserAuthChangeEvent(staff.getEmail(), null, false));
    }

    @Test
    void deleteRevokesTokensForTargetUser() {
        User manager = user(1L, "manager@example.com", UserRole.MANAGER, UserStatus.ACTIVE);
        User staff = user(5L, "staff@example.com", UserRole.STAFF, UserStatus.ACTIVE);
        when(userRepository.findByEmailIgnoreCase(manager.getEmail())).thenReturn(Optional.of(manager));
        when(userRepository.findById(staff.getId())).thenReturn(Optional.of(staff));

        userService.delete(staff.getId(), manager.getEmail());

        verify(userRepository).delete(staff);
        verify(userAuthSessionPort).revokeUserTokens(staff.getId());
        verify(eventPublisher).publishEvent(new UserAuthChangeEvent(staff.getEmail(), null, true));
    }

    @Test
    void resetPasswordRevokesTokensForUserAndUnlocksAccount() {
        User staff = user(5L, "staff@example.com", UserRole.STAFF, UserStatus.ACTIVE);
        when(userRepository.findById(staff.getId())).thenReturn(Optional.of(staff));
        when(passwordEncoder.encode("new-secret")).thenReturn("encoded-secret");

        userService.resetPassword(staff.getId(), "new-secret");

        verify(userRepository).saveAndFlush(staff);
        verify(userRepository).incrementTokenVersionAndGet(staff.getId());
        verify(userAuthSessionPort).revokeUserTokens(staff.getId());
        verify(userAuthSessionPort).unlockAccount(staff.getEmail());
        verify(eventPublisher).publishEvent(new UserAuthChangeEvent(staff.getEmail(), null, true));
        assertThat(staff.isMustChangePassword()).isTrue();
    }

    @Test
    void managerCannotCreateAdminOrManager() {
        User managerActor = user(10L, "mgr@example.com", UserRole.MANAGER, UserStatus.ACTIVE);
        when(userRepository.findByEmailIgnoreCase(managerActor.getEmail())).thenReturn(Optional.of(managerActor));

        com.qros.modules.user.dto.request.CreateUserRequest createAdminReq =
                new com.qros.modules.user.dto.request.CreateUserRequest(
                        "New Admin", "admin2@example.com", null, "Secret123!", UserRole.ADMIN, UserStatus.ACTIVE);

        assertThatThrownBy(() -> userService.create(createAdminReq, managerActor.getEmail()))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.FORBIDDEN));
    }

    @Test
    void managerCannotDeleteAdminOrManager() {
        User managerActor = user(10L, "mgr@example.com", UserRole.MANAGER, UserStatus.ACTIVE);
        User targetAdmin = user(1L, "admin@example.com", UserRole.ADMIN, UserStatus.ACTIVE);
        when(userRepository.findByEmailIgnoreCase(managerActor.getEmail())).thenReturn(Optional.of(managerActor));
        when(userRepository.findById(targetAdmin.getId())).thenReturn(Optional.of(targetAdmin));
        when(userRepository.findByRoleInAndStatusForUpdate(ADMIN_ROLES, UserStatus.ACTIVE))
                .thenReturn(List.of(targetAdmin, managerActor));

        assertThatThrownBy(() -> userService.delete(targetAdmin.getId(), managerActor.getEmail()))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.FORBIDDEN));
    }

    @Test
    void managerCannotResetPasswordForAdmin() {
        User managerActor = user(10L, "mgr@example.com", UserRole.MANAGER, UserStatus.ACTIVE);
        User targetAdmin = user(1L, "admin@example.com", UserRole.ADMIN, UserStatus.ACTIVE);
        when(userRepository.findByEmailIgnoreCase(managerActor.getEmail())).thenReturn(Optional.of(managerActor));
        when(userRepository.findById(targetAdmin.getId())).thenReturn(Optional.of(targetAdmin));

        assertThatThrownBy(() -> userService.resetPassword(targetAdmin.getId(), "new-pass", managerActor.getEmail()))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.FORBIDDEN));
    }

    @Test
    void managerCannotUpdateAdminOrPromoteToAdmin() {
        User managerActor = user(10L, "mgr@example.com", UserRole.MANAGER, UserStatus.ACTIVE);
        User targetAdmin = user(1L, "admin@example.com", UserRole.ADMIN, UserStatus.ACTIVE);
        User targetStaff = user(5L, "staff@example.com", UserRole.STAFF, UserStatus.ACTIVE);
        when(userRepository.findByEmailIgnoreCase(managerActor.getEmail())).thenReturn(Optional.of(managerActor));
        when(userRepository.findById(targetAdmin.getId())).thenReturn(Optional.of(targetAdmin));
        when(userRepository.findById(targetStaff.getId())).thenReturn(Optional.of(targetStaff));

        UpdateUserRequest updateAdminReq = new UpdateUserRequest(
                "Admin Modified", targetAdmin.getEmail(), null, UserRole.ADMIN, UserStatus.ACTIVE);
        assertThatThrownBy(() -> userService.update(targetAdmin.getId(), updateAdminReq, managerActor.getEmail()))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.FORBIDDEN));

        UpdateUserRequest promoteStaffToAdminReq = new UpdateUserRequest(
                "Staff Promoted", targetStaff.getEmail(), null, UserRole.ADMIN, UserStatus.ACTIVE);
        assertThatThrownBy(
                        () -> userService.update(targetStaff.getId(), promoteStaffToAdminReq, managerActor.getEmail()))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.FORBIDDEN));
    }

    @Test
    @SuppressWarnings("unchecked")
    void updateEnforcesPlanLimitWhenReactivatingInactiveOrLockedUser() {
        com.qros.shared.subscription.SubscriptionEntitlementPort entitlementPort =
                mock(com.qros.shared.subscription.SubscriptionEntitlementPort.class);
        org.springframework.beans.factory.ObjectProvider<com.qros.shared.subscription.SubscriptionEntitlementPort>
                provider = mock(org.springframework.beans.factory.ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(entitlementPort);

        UserService quotaAwareService = new UserService(
                userRepository,
                passwordEncoder,
                mock(ApplicationEventPublisher.class),
                mock(UserMapper.class),
                userAuthSessionPort,
                provider);

        User inactiveStaff = user(8L, "inactive@example.com", UserRole.STAFF, UserStatus.INACTIVE);
        when(userRepository.findById(8L)).thenReturn(Optional.of(inactiveStaff));
        when(userRepository.countByStatus(UserStatus.ACTIVE)).thenReturn(5L);
        org.mockito.Mockito.doAnswer(invocation -> {
                    java.util.function.LongSupplier counter = invocation.getArgument(0);
                    if (counter.getAsLong() >= 5L) {
                        throw new BusinessException(ErrorCode.PLAN_LIMIT_EXCEEDED);
                    }
                    return null;
                })
                .when(entitlementPort)
                .assertUserLimitNotExceeded(org.mockito.ArgumentMatchers.any(java.util.function.LongSupplier.class));

        UpdateUserRequest reactivateReq = new UpdateUserRequest(
                "Reactivated Staff", inactiveStaff.getEmail(), null, UserRole.STAFF, UserStatus.ACTIVE);

        assertThatThrownBy(() -> quotaAwareService.update(8L, reactivateReq))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.PLAN_LIMIT_EXCEEDED));

        verify(userRepository, never()).save(inactiveStaff);
    }

    private User user(Long id, String email, UserRole role, UserStatus status) {
        return User.builder()
                .id(id)
                .email(email)
                .fullName("User")
                .password("password")
                .role(role)
                .status(status)
                .build();
    }
}
