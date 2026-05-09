package com.balcorp.routinemanager.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ActionCreateRequest {
    @NotBlank
    private String name;
    private String completionDefinition;
}
