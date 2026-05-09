package com.balcorp.routinemanager.controller;

import com.balcorp.routinemanager.enums.LogLevel;
import com.balcorp.routinemanager.model.SystemLog;
import com.balcorp.routinemanager.repository.SystemLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
public class LogController {

    private final SystemLogRepository logRepository;

    @GetMapping
    @PreAuthorize("hasAuthority('VIEW_LOGS')")
    public ResponseEntity<Map<String, Object>> getLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String level) {

        Page<SystemLog> logPage;
        if (level != null && !level.isEmpty()) {
            logPage = logRepository.findByLevelOrderByCreatedAtDesc(LogLevel.valueOf(level), PageRequest.of(page, size));
        } else {
            logPage = logRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size));
        }

        List<Map<String, Object>> content = logPage.getContent().stream().map(log -> {
            Map<String, Object> item = new HashMap<>();
            item.put("id", log.getId());
            item.put("level", log.getLevel().name());
            item.put("message", log.getMessage());
            item.put("context", log.getContext());
            item.put("userName", log.getUser() != null ? log.getUser().getName() : "Sistema");
            item.put("createdAt", log.getCreatedAt().toString());
            return item;
        }).collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("content", content);
        response.put("totalPages", logPage.getTotalPages());
        response.put("totalElements", logPage.getTotalElements());
        response.put("currentPage", logPage.getNumber());

        return ResponseEntity.ok(response);
    }
}
