package com.qros.modules.user.controller;

import com.qros.modules.user.dto.request.*;
import com.qros.modules.user.dto.response.UserResponse;
import com.qros.modules.user.model.enums.UserStatus;
import com.qros.modules.user.service.UserAvatarService;
import com.qros.modules.user.service.UserQueryService;
import com.qros.modules.user.service.UserService;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.response.ApiResponse;
import com.qros.shared.response.PageResponse;
import jakarta.validation.Valid;
import java.security.Principal;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort.Direction;
import org.springframework.data.web.PageableDefault;
import org.springframework.lang.NonNull;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * UserAdminController - Handles user account management.
 */
@RestController
@RequestMapping(ApiRoutes.USERS)
@PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
public class UserAdminController {

    private final UserService userService;
    private final UserQueryService userQueryService;
    private final UserAvatarService userAvatarService;

    public UserAdminController(
            UserService userService, UserQueryService userQueryService, UserAvatarService userAvatarService) {
        this.userService = userService;
        this.userQueryService = userQueryService;
        this.userAvatarService = userAvatarService;
    }

    @GetMapping
    public ApiResponse<PageResponse<UserResponse>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) UserStatus status,
            @PageableDefault(size = 24, sort = "createdAt", direction = Direction.DESC) Pageable pageable) {
        return ApiResponse.success(PageResponse.from(userQueryService.search(q, status, pageable)));
    }

    @GetMapping("/{id}")
    public ApiResponse<UserResponse> getOne(@PathVariable @NonNull Long id) {
        return ApiResponse.success(userQueryService.getOne(id));
    }

    @PostMapping
    public ApiResponse<UserResponse> create(@Valid @NonNull @RequestBody CreateUserRequest req, Principal principal) {
        String actor = principal != null ? principal.getName() : null;
        return ApiResponse.success("Staff account created successfully", userService.create(req, actor));
    }

    @PutMapping("/{id}")
    public ApiResponse<UserResponse> update(
            @PathVariable @NonNull Long id, @Valid @NonNull @RequestBody UpdateUserRequest req, Principal principal) {
        String actor = principal != null ? principal.getName() : null;
        return ApiResponse.success("Profile updated successfully", userService.update(id, req, actor));
    }

    @PatchMapping("/{id}/reset-password")
    public ApiResponse<Void> resetPassword(
            @PathVariable @NonNull Long id,
            @Valid @NonNull @RequestBody StaffResetPasswordRequest req,
            Principal principal) {
        String actor = principal != null ? principal.getName() : null;
        userService.resetPassword(id, req.newPassword(), actor);
        return ApiResponse.success("Password reset successfully", null);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable @NonNull Long id, @NonNull Principal principal) {
        userService.delete(id, principal.getName());
        return ApiResponse.success("Staff member removed from system", null);
    }

    @PostMapping("/{id}/avatar")
    public ApiResponse<UserResponse> uploadAvatar(
            @PathVariable @NonNull Long id, @RequestParam("file") @NonNull MultipartFile file, Principal principal) {
        String actor = principal != null ? principal.getName() : null;
        UserResponse updated = userAvatarService.uploadAvatar(id, file, actor);
        return ApiResponse.success("Avatar updated successfully", updated);
    }
}
