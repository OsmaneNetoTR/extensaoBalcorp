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
import org.springframework.web.bind.annotation.*;

import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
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
    public ResponseEntity<?> create(@Valid @RequestBody UserCreateRequest request,
                                    @AuthenticationPrincipal User currentUser) {
        try {
            User user = userService.createUser(request, currentUser);
            return ResponseEntity.ok(UserResponse.from(user));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping
    @PreAuthorize("hasAuthority('VIEW_USERS')")
    public ResponseEntity<List<UserResponse>> list(@AuthenticationPrincipal User currentUser) {
        List<UserResponse> users = userService.listByCompany(currentUser.getCompany().getId())
                .stream().map(UserResponse::from).collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }
}
