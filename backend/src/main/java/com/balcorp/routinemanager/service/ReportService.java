package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.dto.response.RoutineResponse;
import com.balcorp.routinemanager.enums.Priority;
import com.balcorp.routinemanager.enums.RoutineStatus;
import com.balcorp.routinemanager.model.Routine;
import com.balcorp.routinemanager.repository.RoutineRepository;
import com.balcorp.routinemanager.util.CsvExporter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final RoutineRepository routineRepository;

    @Transactional(readOnly = true)
    public List<RoutineResponse> getFilteredRoutines(Long companyId, String status, String priority,
                                                      Long projectId, String from, String to) {
        RoutineStatus routineStatus = status != null ? RoutineStatus.valueOf(status) : null;
        Priority routinePriority = priority != null ? Priority.valueOf(priority) : null;
        LocalDateTime fromDate = from != null ? LocalDate.parse(from).atStartOfDay() : null;
        LocalDateTime toDate = to != null ? LocalDate.parse(to).atTime(LocalTime.MAX) : null;

        List<Routine> routines = routineRepository.findFiltered(companyId, routineStatus, routinePriority, projectId, fromDate, toDate);
        return routines.stream().map(RoutineResponse::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public String exportCsv(Long companyId, String status, String priority,
                            Long projectId, String from, String to) {
        List<RoutineResponse> routines = getFilteredRoutines(companyId, status, priority, projectId, from, to);
        return CsvExporter.exportRoutines(routines);
    }
}
