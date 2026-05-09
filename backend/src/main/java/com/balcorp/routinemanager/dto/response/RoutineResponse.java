package com.balcorp.routinemanager.dto.response;

import com.balcorp.routinemanager.model.Routine;
import lombok.Data;

import java.util.List;
import java.util.stream.Collectors;

@Data
public class RoutineResponse {
    private Long id;
    private String name;
    private String projectName;
    private Long projectId;
    private String creatorName;
    private String status;
    private String priority;
    private Boolean recurring;
    private String recurrenceRule;
    private String deadline;
    private String createdAt;
    private List<String> tags;
    private List<DelegationInfo> delegations;
    private List<ActionInfo> actions;

    @Data
    public static class DelegationInfo {
        private Long id;
        private String employeeName;
        private String progressStatus;
        private Float progressPercentage;
    }

    @Data
    public static class ActionInfo {
        private Long id;
        private String name;
        private String completionDefinition;
        private String status;
    }

    public static RoutineResponse from(Routine r) {
        RoutineResponse resp = new RoutineResponse();
        resp.setId(r.getId());
        resp.setName(r.getName());
        resp.setProjectName(r.getProject().getName());
        resp.setProjectId(r.getProject().getId());
        resp.setCreatorName(r.getCreator().getName());
        resp.setStatus(r.getStatus().name());
        resp.setPriority(r.getPriority().name());
        resp.setRecurring(r.getRecurring());
        resp.setRecurrenceRule(r.getRecurrenceRule());
        resp.setDeadline(r.getDeadline() != null ? r.getDeadline().toString() : null);
        resp.setCreatedAt(r.getCreatedAt().toString());
        resp.setTags(r.getTags().stream().map(t -> t.getName()).collect(Collectors.toList()));
        resp.setDelegations(r.getDelegations().stream().map(d -> {
            DelegationInfo di = new DelegationInfo();
            di.setId(d.getId());
            di.setEmployeeName(d.getEmployee().getName());
            di.setProgressStatus(d.getProgressStatus().name());
            di.setProgressPercentage(d.getProgressPercentage());
            return di;
        }).collect(Collectors.toList()));
        resp.setActions(r.getActions().stream().map(a -> {
            ActionInfo ai = new ActionInfo();
            ai.setId(a.getId());
            ai.setName(a.getName());
            ai.setCompletionDefinition(a.getCompletionDefinition());
            ai.setStatus(a.getStatus().name());
            return ai;
        }).collect(Collectors.toList()));
        return resp;
    }
}
