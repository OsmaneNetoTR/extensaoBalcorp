package com.balcorp.routinemanager.dto.response;

import com.balcorp.routinemanager.model.User;
import lombok.Data;

@Data
public class UserResponse {
    private Long id;
    private String name;
    private String cpf;
    private String email;
    private String level;
    private String status;
    private String createdAt;

    public static UserResponse from(User u) {
        UserResponse r = new UserResponse();
        r.setId(u.getId());
        r.setName(u.getName());
        r.setCpf(u.getCpf());
        r.setEmail(u.getEmail());
        r.setLevel(u.getLevel().name());
        r.setStatus(u.getStatus().name());
        r.setCreatedAt(u.getCreatedAt().toString());
        return r;
    }
}
