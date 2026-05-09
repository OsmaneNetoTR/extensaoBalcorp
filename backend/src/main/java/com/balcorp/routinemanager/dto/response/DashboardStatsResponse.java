package com.balcorp.routinemanager.dto.response;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class DashboardStatsResponse {
    private long totalRoutines;
    private long pendingRoutines;
    private long inProgressRoutines;
    private long completedRoutines;
    private long cancelledRoutines;
    private long overdueRoutines;

    private long totalUsers;
    private long activeUsers;
    private long blockedUsers;
    private long totalProjects;

    private Map<String, Long> routinesByPriority;
    private List<MonthlyCount> routinesCompletedPerMonth;
    private List<TopEmployee> topDelegatedEmployees;
    private List<RecentLog> recentActivity;

    @Data
    public static class MonthlyCount {
        private String month;
        private long count;

        public MonthlyCount(String month, long count) {
            this.month = month;
            this.count = count;
        }
    }

    @Data
    public static class TopEmployee {
        private String name;
        private long completedCount;

        public TopEmployee(String name, long completedCount) {
            this.name = name;
            this.completedCount = completedCount;
        }
    }

    @Data
    public static class RecentLog {
        private String level;
        private String message;
        private String context;
        private String userName;
        private String createdAt;

        public RecentLog(String level, String message, String context, String userName, String createdAt) {
            this.level = level;
            this.message = message;
            this.context = context;
            this.userName = userName;
            this.createdAt = createdAt;
        }
    }
}
