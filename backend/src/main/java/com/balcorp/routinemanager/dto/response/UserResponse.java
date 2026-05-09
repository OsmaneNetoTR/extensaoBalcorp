package com.balcorp.routinemanager.dto.response;

import com.balcorp.routinemanager.model.Permission;
import com.balcorp.routinemanager.model.User;
import lombok.Data;

import java.util.Set;
import java.util.stream.Collectors;

@Data
public class UserResponse {
    private Long id;
    private String name;
    private String cpf;
    private String email;
    private String level;
    private String status;
    private String createdAt;
    private Set<String> permissions;

    public static UserResponse from(User u) {
        UserResponse r = new UserResponse();
        r.setId(u.getId());
        r.setName(u.getName());
        r.setCpf(u.getCpf());
        r.setEmail(u.getEmail());
        r.setLevel(u.getLevel().name());
        r.setStatus(u.getStatus().name());
        r.setCreatedAt(u.getCreatedAt().toString());
        r.setPermissions(u.getPermissions().stream()
                .map(Permission::getName)
                .collect(Collectors.toSet()));
        return r;
    }
}
