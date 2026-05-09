package com.balcorp.routinemanager.controller;

import com.balcorp.routinemanager.dto.response.ProjectResponse;
import com.balcorp.routinemanager.model.Project;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.service.ProjectService;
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
@RequestMapping("/api/projects")
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    public ResponseEntity<List<ProjectResponse>> list(@AuthenticationPrincipal User currentUser) {
        List<ProjectResponse> projects = projectService.listByCompany(currentUser.getCompany().getId())
                .stream().map(ProjectResponse::from).collect(Collectors.toList());
        return ResponseEntity.ok(projects);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('MANAGE_PROJECTS')")
    @Transactional
    public ResponseEntity<ProjectResponse> create(@RequestBody Map<String, String> body,
                                                  @AuthenticationPrincipal User currentUser) {
        Project project = projectService.create(body.get("name"), currentUser);
        return ResponseEntity.ok(ProjectResponse.from(project));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('MANAGE_PROJECTS')")
    @Transactional
    public ResponseEntity<ProjectResponse> update(@PathVariable Long id,
                                                  @RequestBody Map<String, String> body,
                                                  @AuthenticationPrincipal User currentUser) {
        Project project = projectService.update(id, body.get("name"), currentUser);
        return ResponseEntity.ok(ProjectResponse.from(project));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('MANAGE_PROJECTS')")
    @Transactional
    public ResponseEntity<Void> delete(@PathVariable Long id,
                                       @AuthenticationPrincipal User currentUser) {
        projectService.delete(id, currentUser);
        return ResponseEntity.noContent().build();
    }
}
