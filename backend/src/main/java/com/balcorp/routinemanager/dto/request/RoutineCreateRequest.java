package com.balcorp.routinemanager.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RoutineCreateRequest {
    @NotBlank
    private String name;
    @NotNull
    private Long projectId;
    private String priority;
    private String deadline;
    private Boolean recurring;
    private String recurrenceRule;
}
