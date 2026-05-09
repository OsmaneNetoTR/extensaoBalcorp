package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.dto.request.LoginRequest;
import com.balcorp.routinemanager.dto.response.AuthResponse;
import com.balcorp.routinemanager.enums.UserStatus;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.repository.UserRepository;
import com.balcorp.routinemanager.security.JwtService;
import lombok.RequiredArgsConstructor;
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

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new RuntimeException("E-mail ou senha incorretos."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("E-mail ou senha incorretos.");
        }

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new RuntimeException("Usuario bloqueado ou inativo.");
        }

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
