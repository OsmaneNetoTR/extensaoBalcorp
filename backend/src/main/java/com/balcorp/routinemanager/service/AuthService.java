package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.dto.request.LoginRequest;
import com.balcorp.routinemanager.dto.response.AuthResponse;
import com.balcorp.routinemanager.enums.UserStatus;
import com.balcorp.routinemanager.exception.BusinessException;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.repository.UserRepository;
import com.balcorp.routinemanager.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().toLowerCase().trim();
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            auditService.warn("Tentativa de login com e-mail inexistente: " + email, "AUTH", null);
            throw new BusinessException("E-mail ou senha incorretos.", HttpStatus.UNAUTHORIZED);
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            auditService.warn("Senha incorreta para: " + email, "AUTH", user);
            throw new BusinessException("E-mail ou senha incorretos.", HttpStatus.UNAUTHORIZED);
        }

        if (user.getStatus() != UserStatus.ACTIVE) {
            auditService.warn("Login bloqueado — usuario inativo: " + email, "AUTH", user);
            throw new BusinessException("Usuario bloqueado ou inativo.", HttpStatus.FORBIDDEN);
        }

        auditService.info("Login bem-sucedido: " + email, "AUTH", user);

        String token = jwtService.generateToken(
                user.getId(), user.getEmail(),
                user.getLevel().name(), user.getCompany().getId());

        var permissions = user.getPermissions().stream()
                .map(p -> p.getName())
                .collect(Collectors.toSet());

        return new AuthResponse(token, user.getId(), user.getName(),
                user.getEmail(), user.getLevel().name(),
                user.getCompany().getId(), user.getCompany().getName(), permissions);
    }
}
