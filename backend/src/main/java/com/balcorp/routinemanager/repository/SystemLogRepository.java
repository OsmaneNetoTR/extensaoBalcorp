package com.balcorp.routinemanager.repository;

import com.balcorp.routinemanager.enums.LogLevel;
import com.balcorp.routinemanager.model.SystemLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SystemLogRepository extends JpaRepository<SystemLog, Long> {
    Page<SystemLog> findAllByOrderByCreatedAtDesc(Pageable pageable);

    Page<SystemLog> findByLevelOrderByCreatedAtDesc(LogLevel level, Pageable pageable);

    List<SystemLog> findTop10ByOrderByCreatedAtDesc();
}
