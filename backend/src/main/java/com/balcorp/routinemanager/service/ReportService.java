package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.dto.response.RoutineResponse;
import com.balcorp.routinemanager.enums.Priority;
import com.balcorp.routinemanager.enums.RoutineStatus;
import com.balcorp.routinemanager.model.Routine;
import com.balcorp.routinemanager.repository.RoutineRepository;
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

        StringBuilder csv = new StringBuilder();
        csv.append("ID,Nome,Projeto,Prioridade,Status,Recorrente,Data Limite,Criado em\n");

        for (RoutineResponse r : routines) {
            csv.append(r.getId()).append(",");
            csv.append(escapeCsv(r.getName())).append(",");
            csv.append(escapeCsv(r.getProjectName())).append(",");
            csv.append(r.getPriority()).append(",");
            csv.append(r.getStatus()).append(",");
            csv.append(r.getRecurring() != null && r.getRecurring() ? "Sim" : "Nao").append(",");
            csv.append(r.getDeadline() != null ? r.getDeadline() : "").append(",");
            csv.append(r.getCreatedAt() != null ? r.getCreatedAt() : "").append("\n");
        }

        return csv.toString();
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
