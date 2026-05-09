package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.dto.response.DashboardStatsResponse;
import com.balcorp.routinemanager.enums.RoutineStatus;
import com.balcorp.routinemanager.enums.UserStatus;
import com.balcorp.routinemanager.model.SystemLog;
import com.balcorp.routinemanager.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final RoutineRepository routineRepository;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final RoutineDelegationRepository delegationRepository;
    private final SystemLogRepository logRepository;

    @Transactional(readOnly = true)
    public DashboardStatsResponse getStats(Long companyId) {
        DashboardStatsResponse stats = new DashboardStatsResponse();

        stats.setTotalRoutines(routineRepository.countByProjectCreatorCompanyId(companyId));
        stats.setPendingRoutines(routineRepository.countByProjectCreatorCompanyIdAndStatus(companyId, RoutineStatus.PENDING));
        stats.setInProgressRoutines(routineRepository.countByProjectCreatorCompanyIdAndStatus(companyId, RoutineStatus.IN_PROGRESS));
        stats.setCompletedRoutines(routineRepository.countByProjectCreatorCompanyIdAndStatus(companyId, RoutineStatus.COMPLETED));
        stats.setCancelledRoutines(routineRepository.countByProjectCreatorCompanyIdAndStatus(companyId, RoutineStatus.CANCELLED));
        stats.setOverdueRoutines(routineRepository.countOverdue(companyId, LocalDateTime.now()));

        stats.setTotalUsers(userRepository.countByCompanyId(companyId));
        stats.setActiveUsers(userRepository.countByCompanyIdAndStatus(companyId, UserStatus.ACTIVE));
        stats.setBlockedUsers(userRepository.countByCompanyIdAndStatus(companyId, UserStatus.BLOCKED));
        stats.setTotalProjects(projectRepository.findByCompanyId(companyId).size());

        List<Object[]> byPriority = routineRepository.countByCompanyGroupByPriority(companyId);
        Map<String, Long> priorityMap = new LinkedHashMap<>();
        priorityMap.put("HIGH", 0L);
        priorityMap.put("MEDIUM", 0L);
        priorityMap.put("LOW", 0L);
        for (Object[] row : byPriority) {
            priorityMap.put(row[0].toString(), (Long) row[1]);
        }
        stats.setRoutinesByPriority(priorityMap);

        LocalDateTime sixMonthsAgo = LocalDateTime.now().minusMonths(6);
        List<Object[]> monthly = routineRepository.countCompletedPerMonth(companyId, sixMonthsAgo);
        stats.setRoutinesCompletedPerMonth(monthly.stream()
                .map(row -> new DashboardStatsResponse.MonthlyCount((String) row[0], (Long) row[1]))
                .collect(Collectors.toList()));

        List<Object[]> topEmployees = delegationRepository.findTopEmployeesByCompany(companyId);
        stats.setTopDelegatedEmployees(topEmployees.stream()
                .limit(5)
                .map(row -> new DashboardStatsResponse.TopEmployee((String) row[0], (Long) row[1]))
                .collect(Collectors.toList()));

        List<SystemLog> recentLogs = logRepository.findTop10ByOrderByCreatedAtDesc();
        stats.setRecentActivity(recentLogs.stream()
                .map(log -> new DashboardStatsResponse.RecentLog(
                        log.getLevel().name(),
                        log.getMessage(),
                        log.getContext(),
                        log.getUser() != null ? log.getUser().getName() : "Sistema",
                        log.getCreatedAt().toString()))
                .collect(Collectors.toList()));

        return stats;
    }
}
