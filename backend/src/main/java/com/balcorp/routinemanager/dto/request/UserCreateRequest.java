package com.balcorp.routinemanager.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UserCreateRequest {
    @NotBlank
    private String name;
    @NotBlank @Size(min = 11, max = 14)
    private String cpf;
    @NotBlank @Email
    private String email;
    @NotBlank @Size(min = 8, message = "Senha deve ter no minimo 8 caracteres.")
    @jakarta.validation.constraints.Pattern(
            regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$",
            message = "Senha deve conter ao menos uma maiuscula, uma minuscula e um numero.")
    private String password;
    @NotBlank
    private String level;
}
