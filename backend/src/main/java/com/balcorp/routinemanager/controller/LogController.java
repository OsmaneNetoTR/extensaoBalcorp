package com.balcorp.routinemanager.controller;

import com.balcorp.routinemanager.dto.response.LogResponse;
import com.balcorp.routinemanager.service.LogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
public class LogController {

    private final LogService logService;

    @GetMapping
    @PreAuthorize("hasAuthority('VIEW_LOGS')")
    public ResponseEntity<Page<LogResponse>> getLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String level) {

        return ResponseEntity.ok(logService.getLogs(page, size, level));
    }
}
