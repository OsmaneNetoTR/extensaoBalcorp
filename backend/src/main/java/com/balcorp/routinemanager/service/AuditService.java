package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.enums.LogLevel;
import com.balcorp.routinemanager.model.SystemLog;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.repository.SystemLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final SystemLogRepository logRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void log(LogLevel level, String message, String context, User user) {
        SystemLog entry = new SystemLog();
        entry.setLevel(level);
        entry.setMessage(message);
        entry.setContext(context);
        entry.setUser(user);
        logRepository.save(entry);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void info(String message, String context, User user) {
        log(LogLevel.INFO, message, context, user);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void warn(String message, String context, User user) {
        log(LogLevel.WARNING, message, context, user);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void error(String message, String context, User user) {
        log(LogLevel.ERROR, message, context, user);
    }
}
