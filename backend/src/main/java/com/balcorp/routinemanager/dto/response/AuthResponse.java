package com.balcorp.routinemanager.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.Set;

@Data @AllArgsConstructor
public class AuthResponse {
    private String token;
    private Long userId;
    private String name;
    private String email;
    private String level;
    private Long companyId;
    private String companyName;
    private Set<String> permissions;
}
