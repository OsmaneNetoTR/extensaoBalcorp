package com.balcorp.routinemanager.controller;

import com.balcorp.routinemanager.dto.request.UserCreateRequest;
import com.balcorp.routinemanager.dto.response.UserResponse;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserController {

    private final UserService userService;

    @PostMapping
    @PreAuthorize("hasAuthority('CREATE_USER')")
    @Transactional
    public ResponseEntity<UserResponse> create(@Valid @RequestBody UserCreateRequest request,
                                               @AuthenticationPrincipal User currentUser) {
        User user = userService.createUser(request, currentUser);
        return ResponseEntity.ok(UserResponse.from(user));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('VIEW_USERS')")
    public ResponseEntity<List<UserResponse>> list(@AuthenticationPrincipal User currentUser) {
        List<UserResponse> users = userService.listByCompany(currentUser.getCompany().getId())
                .stream().map(UserResponse::from).collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('EDIT_USER')")
    @Transactional
    public ResponseEntity<UserResponse> update(@PathVariable Long id,
                                               @RequestBody Map<String, String> body,
                                               @AuthenticationPrincipal User currentUser) {
        User user = userService.updateUser(id, body.get("name"), body.get("email"),
                body.get("level"), currentUser);
        return ResponseEntity.ok(UserResponse.from(user));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAuthority('MANAGE_USER_STATUS')")
    @Transactional
    public ResponseEntity<UserResponse> updateStatus(@PathVariable Long id,
                                                     @RequestBody Map<String, String> body,
                                                     @AuthenticationPrincipal User currentUser) {
        User user = userService.updateStatus(id, body.get("status"), currentUser);
        return ResponseEntity.ok(UserResponse.from(user));
    }

    @PutMapping("/{id}/permissions")
    @PreAuthorize("hasAuthority('MANAGE_PERMISSIONS')")
    @Transactional
    public ResponseEntity<UserResponse> updatePermissions(@PathVariable Long id,
                                                          @RequestBody Map<String, Set<String>> body,
                                                          @AuthenticationPrincipal User currentUser) {
        User user = userService.updatePermissions(id, body.get("permissions"), currentUser);
        return ResponseEntity.ok(UserResponse.from(user));
    }

    @GetMapping("/permissions")
    public ResponseEntity<List<Map<String, Object>>> listPermissions() {
        List<Map<String, Object>> permissions = userService.listAllPermissions().stream()
                .map(p -> Map.<String, Object>of(
                        "id", p.getId(),
                        "name", p.getName(),
                        "description", p.getDescription()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(permissions);
    }
}
