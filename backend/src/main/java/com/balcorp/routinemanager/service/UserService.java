package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.dto.request.UserCreateRequest;
import com.balcorp.routinemanager.enums.UserLevel;
import com.balcorp.routinemanager.enums.UserStatus;
import com.balcorp.routinemanager.model.Permission;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.repository.PermissionRepository;
import com.balcorp.routinemanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final PermissionRepository permissionRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public User createUser(UserCreateRequest request, User currentUser) {
        String cpf = request.getCpf().replaceAll("[^0-9]", "");
        if (!isValidCpf(cpf)) {
            throw new RuntimeException("CPF invalido.");
        }

        String email = request.getEmail().toLowerCase().trim();

        if (userRepository.existsByCpf(cpf)) {
            throw new RuntimeException("CPF ja cadastrado.");
        }
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("E-mail ja cadastrado.");
        }

        UserLevel level;
        try {
            level = UserLevel.valueOf(request.getLevel().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Nivel de usuario invalido.");
        }

        if (currentUser.getLevel() == UserLevel.ADMIN &&
                (level == UserLevel.ADMIN || level == UserLevel.MASTER)) {
            throw new RuntimeException("ADMIN nao pode criar usuarios ADMIN ou MASTER.");
        }

        User user = new User();
        user.setName(request.getName());
        user.setCpf(cpf);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setLevel(level);
        user.setStatus(UserStatus.ACTIVE);
        user.setCompany(currentUser.getCompany());

        Set<Permission> perms = new HashSet<>();
        if (level == UserLevel.MASTER) {
            perms.addAll(permissionRepository.findAll());
        } else if (level == UserLevel.ADMIN) {
            List.of("CREATE_USER", "VIEW_USERS", "CREATE_ROUTINE", "VIEW_ROUTINES", "DELEGATE_ROUTINE")
                    .forEach(name -> permissionRepository.findByName(name).ifPresent(perms::add));
        } else {
            List.of("VIEW_ROUTINES", "UPDATE_ACTION_STATUS")
                    .forEach(name -> permissionRepository.findByName(name).ifPresent(perms::add));
        }
        user.setPermissions(perms);

        try {
            return userRepository.save(user);
        } catch (DataIntegrityViolationException e) {
            throw new RuntimeException("CPF ou e-mail ja cadastrado.");
        }
    }

    public List<User> listByCompany(Long companyId) {
        return userRepository.findByCompanyId(companyId);
    }

    private boolean isValidCpf(String cpf) {
        if (cpf == null || cpf.length() != 11 || cpf.chars().distinct().count() == 1) {
            return false;
        }
        for (int t = 9; t < 11; t++) {
            int sum = 0;
            for (int i = 0; i < t; i++) {
                sum += (cpf.charAt(i) - '0') * ((t + 1) - i);
            }
            int digit = (sum * 10) % 11;
            if (digit == 10) digit = 0;
            if (cpf.charAt(t) - '0' != digit) return false;
        }
        return true;
    }
}
