package com.balcorp.routinemanager.controller;

import com.balcorp.routinemanager.model.RoutineDelegation;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.service.DelegationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DelegationController {

    private final DelegationService delegationService;

    @PostMapping("/api/routines/{routineId}/delegations")
    @PreAuthorize("hasAuthority('DELEGATE_ROUTINE')")
    @Transactional
    public ResponseEntity<?> delegate(@PathVariable Long routineId, @RequestBody Map<String, Long> body,
                                      @AuthenticationPrincipal User currentUser) {
        try {
            RoutineDelegation d = delegationService.delegate(routineId, body.get("employeeId"), currentUser);
            return ResponseEntity.ok(Map.of("id", d.getId(), "status", d.getProgressStatus().name()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/api/delegations/{id}/progress")
    @PreAuthorize("hasAuthority('UPDATE_ACTION_STATUS')")
    @Transactional
    public ResponseEntity<?> updateProgress(@PathVariable Long id, @RequestBody Map<String, Object> body,
                                            @AuthenticationPrincipal User currentUser) {
        try {
            Float percentage = ((Number) body.get("percentage")).floatValue();
            String status = (String) body.get("status");
            RoutineDelegation d = delegationService.updateProgress(id, percentage, status, currentUser);
            return ResponseEntity.ok(Map.of(
                    "id", d.getId(),
                    "progressPercentage", d.getProgressPercentage(),
                    "progressStatus", d.getProgressStatus().name()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/api/delegations/mine")
    public ResponseEntity<?> myDelegations(@AuthenticationPrincipal User currentUser) {
        List<RoutineDelegation> delegations = delegationService.getMyDelegations(currentUser.getId());
        return ResponseEntity.ok(delegations.stream().map(d -> Map.of(
                "id", d.getId(),
                "routineName", d.getRoutine().getName(),
                "routineId", d.getRoutine().getId(),
                "progressStatus", d.getProgressStatus().name(),
                "progressPercentage", d.getProgressPercentage()
        )).toList());
    }
}
