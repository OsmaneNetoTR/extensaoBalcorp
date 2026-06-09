package com.balcorp.routinemanager.dto.response;

import com.balcorp.routinemanager.model.SystemLog;
import lombok.Data;

import java.time.format.DateTimeFormatter;

@Data
public class LogResponse {

    private Long id;
    private String level;
    private String message;
    private String context;
    private String userName;
    private String createdAt;

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    public static LogResponse from(SystemLog log) {
        LogResponse r = new LogResponse();
        r.setId(log.getId());
        r.setLevel(log.getLevel().name());
        r.setMessage(log.getMessage());
        r.setContext(log.getContext());
        r.setUserName(log.getUser() != null ? log.getUser().getName() : "Sistema");
        r.setCreatedAt(log.getCreatedAt().format(FORMATTER));
        return r;
    }
}
