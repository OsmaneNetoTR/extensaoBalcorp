package com.balcorp.routinemanager.controller;

import com.balcorp.routinemanager.dto.request.ActionCreateRequest;
import com.balcorp.routinemanager.model.Action;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.service.ActionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ActionController {

    private final ActionService actionService;

    @PostMapping("/api/routines/{routineId}/actions")
    @PreAuthorize("hasAuthority('CREATE_ROUTINE')")
    @Transactional
    public ResponseEntity<?> create(@PathVariable Long routineId,
                                    @Valid @RequestBody ActionCreateRequest request,
                                    @AuthenticationPrincipal User currentUser) {
        try {
            Action action = actionService.create(routineId, request, currentUser);
            return ResponseEntity.ok(Map.of(
                    "id", action.getId(),
                    "name", action.getName(),
                    "status", action.getStatus().name()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/api/routines/{routineId}/actions")
    @PreAuthorize("hasAuthority('VIEW_ROUTINES')")
    public ResponseEntity<?> list(@PathVariable Long routineId, @AuthenticationPrincipal User currentUser) {
        try {
            return ResponseEntity.ok(actionService.listByRoutine(routineId, currentUser.getCompany().getId()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/api/actions/{id}/status")
    @PreAuthorize("hasAuthority('UPDATE_ACTION_STATUS')")
    @Transactional
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body,
                                          @AuthenticationPrincipal User currentUser) {
        try {
            Action action = actionService.updateStatus(id, body.get("status"), currentUser.getCompany().getId());
            return ResponseEntity.ok(Map.of("id", action.getId(), "status", action.getStatus().name()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
