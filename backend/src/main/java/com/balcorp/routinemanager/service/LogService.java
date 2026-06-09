package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.dto.response.LogResponse;
import com.balcorp.routinemanager.enums.LogLevel;
import com.balcorp.routinemanager.model.SystemLog;
import com.balcorp.routinemanager.repository.SystemLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class LogService {

    private final SystemLogRepository logRepository;

    public Page<LogResponse> getLogs(int page, int size, String level) {
        PageRequest pageRequest = PageRequest.of(page, size);
        Page<SystemLog> logPage;
        if (level != null && !level.isEmpty()) {
            logPage = logRepository.findByLevelOrderByCreatedAtDesc(LogLevel.valueOf(level), pageRequest);
        } else {
            logPage = logRepository.findAllByOrderByCreatedAtDesc(pageRequest);
        }
        // mapeamento dentro da transação — User lazy é acessível aqui
        return logPage.map(LogResponse::from);
    }
}
