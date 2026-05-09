package com.balcorp.routinemanager.controller;

import com.balcorp.routinemanager.model.Project;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProjectController {

    private final ProjectRepository projectRepository;

    @GetMapping
    public ResponseEntity<?> list(@AuthenticationPrincipal User currentUser) {
        var projects = projectRepository.findByCompanyId(currentUser.getCompany().getId());
        return ResponseEntity.ok(projects.stream().map(p -> Map.of(
                "id", p.getId(),
                "name", p.getName(),
                "creatorName", p.getCreator().getName()
        )).toList());
    }

    @PostMapping
    @PreAuthorize("hasAuthority('MANAGE_PROJECTS')")
    @Transactional
    public ResponseEntity<?> create(@RequestBody Map<String, String> body,
                                    @AuthenticationPrincipal User currentUser) {
        Project project = new Project();
        project.setName(body.get("name"));
        project.setCreator(currentUser);
        projectRepository.save(project);
        return ResponseEntity.ok(Map.of("id", project.getId(), "name", project.getName()));
    }
}
