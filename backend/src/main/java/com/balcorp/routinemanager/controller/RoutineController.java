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
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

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
    public ResponseEntity<RoutineResponse> create(@Valid @RequestBody RoutineCreateRequest request,
                                                  @AuthenticationPrincipal User currentUser) {
        Routine routine = routineService.create(request, currentUser);
        return ResponseEntity.ok(RoutineResponse.from(routine));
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
    public ResponseEntity<RoutineResponse> getById(@PathVariable Long id,
                                                   @AuthenticationPrincipal User currentUser) {
        Routine routine = routineService.findByIdAndCompany(id, currentUser.getCompany().getId());
        return ResponseEntity.ok(RoutineResponse.from(routine));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('CREATE_ROUTINE')")
    @Transactional
    public ResponseEntity<RoutineResponse> update(@PathVariable Long id,
                                                  @RequestBody Map<String, Object> body,
                                                  @AuthenticationPrincipal User currentUser) {
        Routine routine = routineService.update(id,
                (String) body.get("name"),
                body.get("projectId") != null ? ((Number) body.get("projectId")).longValue() : null,
                (String) body.get("priority"),
                (String) body.get("deadline"),
                (Boolean) body.get("recurring"),
                (String) body.get("recurrenceRule"),
                currentUser);
        return ResponseEntity.ok(RoutineResponse.from(routine));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('CREATE_ROUTINE')")
    @Transactional
    public ResponseEntity<Void> delete(@PathVariable Long id,
                                       @AuthenticationPrincipal User currentUser) {
        routineService.delete(id, currentUser);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAuthority('CREATE_ROUTINE')")
    @Transactional
    public ResponseEntity<RoutineResponse> updateStatus(@PathVariable Long id,
                                                        @RequestBody Map<String, String> body,
                                                        @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(RoutineResponse.from(
                routineService.updateStatus(id, body.get("status"), currentUser.getCompany().getId())));
    }
}
