package com.balcorp.routinemanager.controller;

import com.balcorp.routinemanager.dto.request.RoutineCreateRequest;
import com.balcorp.routinemanager.dto.response.RoutineResponse;
import com.balcorp.routinemanager.model.Routine;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.service.RoutineService;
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
@RequestMapping("/api/routines")
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RoutineController {

    private final RoutineService routineService;

    @PostMapping
    @PreAuthorize("hasAuthority('CREATE_ROUTINE')")
    @Transactional
    public ResponseEntity<?> create(@Valid @RequestBody RoutineCreateRequest request,
                                    @AuthenticationPrincipal User currentUser) {
        try {
            Routine routine = routineService.create(request, currentUser);
            return ResponseEntity.ok(RoutineResponse.from(routine));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping
    @PreAuthorize("hasAuthority('VIEW_ROUTINES')")
    public ResponseEntity<List<RoutineResponse>> list(@AuthenticationPrincipal User currentUser) {
        List<RoutineResponse> routines = routineService.listByCompany(currentUser.getCompany().getId())
                .stream().map(RoutineResponse::from).collect(Collectors.toList());
        return ResponseEntity.ok(routines);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('VIEW_ROUTINES')")
    public ResponseEntity<?> getById(@PathVariable Long id, @AuthenticationPrincipal User currentUser) {
        try {
            Routine routine = routineService.findByIdAndCompany(id, currentUser.getCompany().getId());
            return ResponseEntity.ok(RoutineResponse.from(routine));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAuthority('CREATE_ROUTINE')")
    @Transactional
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body,
                                          @AuthenticationPrincipal User currentUser) {
        try {
            return ResponseEntity.ok(RoutineResponse.from(
                    routineService.updateStatus(id, body.get("status"), currentUser.getCompany().getId())));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
