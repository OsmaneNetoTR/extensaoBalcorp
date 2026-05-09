package com.balcorp.routinemanager.dto.response;

import com.balcorp.routinemanager.model.Project;
import lombok.Data;

@Data
public class ProjectResponse {
    private Long id;
    private String name;
    private String creatorName;
    private int routineCount;
    private String createdAt;

    public static ProjectResponse from(Project p) {
        ProjectResponse r = new ProjectResponse();
        r.setId(p.getId());
        r.setName(p.getName());
        r.setCreatorName(p.getCreator().getName());
        r.setRoutineCount(p.getRoutines() != null ? p.getRoutines().size() : 0);
        r.setCreatedAt(p.getCreatedAt().toString());
        return r;
    }
}
