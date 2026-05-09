package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.dto.request.UserCreateRequest;
import com.balcorp.routinemanager.enums.UserLevel;
import com.balcorp.routinemanager.enums.UserStatus;
import com.balcorp.routinemanager.exception.BusinessException;
import com.balcorp.routinemanager.exception.ForbiddenException;
import com.balcorp.routinemanager.exception.ResourceNotFoundException;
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
            throw new BusinessException("CPF invalido.");
        }

        String email = request.getEmail().toLowerCase().trim();

        if (userRepository.existsByCpf(cpf)) {
            throw new BusinessException("CPF ja cadastrado.");
        }
        if (userRepository.existsByEmail(email)) {
            throw new BusinessException("E-mail ja cadastrado.");
        }

        UserLevel level = parseEnum(UserLevel.class, request.getLevel(), "Nivel de usuario invalido.");

        if (currentUser.getLevel() == UserLevel.ADMIN &&
                (level == UserLevel.ADMIN || level == UserLevel.MASTER)) {
            throw new ForbiddenException("ADMIN nao pode criar usuarios ADMIN ou MASTER.");
        }

        User user = new User();
        user.setName(request.getName());
        user.setCpf(cpf);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setLevel(level);
        user.setStatus(UserStatus.ACTIVE);
        user.setCompany(currentUser.getCompany());
        user.setPermissions(getDefaultPermissions(level));

        try {
            return userRepository.save(user);
        } catch (DataIntegrityViolationException e) {
            throw new BusinessException("CPF ou e-mail ja cadastrado.");
        }
    }

    public List<User> listByCompany(Long companyId) {
        return userRepository.findByCompanyId(companyId);
    }

    public User findByIdAndCompany(Long id, Long companyId) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario nao encontrado."));
        if (!user.getCompany().getId().equals(companyId)) {
            throw new ForbiddenException("Acesso negado a este usuario.");
        }
        return user;
    }

    @Transactional
    public User updateUser(Long id, String name, String email, String level, User currentUser) {
        User user = findByIdAndCompany(id, currentUser.getCompany().getId());

        if (currentUser.getLevel() == UserLevel.ADMIN && user.getLevel() != UserLevel.EMPLOYEE) {
            throw new ForbiddenException("ADMIN so pode editar usuarios EMPLOYEE.");
        }

        if (name != null && !name.isBlank()) {
            user.setName(name);
        }
        if (email != null && !email.isBlank()) {
            String normalized = email.toLowerCase().trim();
            if (!normalized.equals(user.getEmail()) && userRepository.existsByEmail(normalized)) {
                throw new BusinessException("E-mail ja cadastrado.");
            }
            user.setEmail(normalized);
        }
        if (level != null && !level.isBlank()) {
            if (currentUser.getLevel() != UserLevel.MASTER) {
                throw new ForbiddenException("Apenas MASTER pode alterar o nivel do usuario.");
            }
            UserLevel newLevel = parseEnum(UserLevel.class, level, "Nivel de usuario invalido.");
            user.setLevel(newLevel);
            user.setPermissions(getDefaultPermissions(newLevel));
        }

        return userRepository.save(user);
    }

    @Transactional
    public User updateStatus(Long id, String status, User currentUser) {
        User user = findByIdAndCompany(id, currentUser.getCompany().getId());

        if (user.getId().equals(currentUser.getId())) {
            throw new BusinessException("Voce nao pode alterar seu proprio status.");
        }
        if (currentUser.getLevel() == UserLevel.ADMIN && user.getLevel() != UserLevel.EMPLOYEE) {
            throw new ForbiddenException("ADMIN so pode alterar status de EMPLOYEE.");
        }

        UserStatus newStatus = parseEnum(UserStatus.class, status, "Status invalido.");
        user.setStatus(newStatus);
        return userRepository.save(user);
    }

    @Transactional
    public User updatePermissions(Long id, Set<String> permissionNames, User currentUser) {
        User user = findByIdAndCompany(id, currentUser.getCompany().getId());

        if (currentUser.getLevel() == UserLevel.ADMIN && user.getLevel() != UserLevel.EMPLOYEE) {
            throw new ForbiddenException("ADMIN so pode gerenciar permissoes de EMPLOYEE.");
        }
        if (user.getLevel() == UserLevel.MASTER) {
            throw new BusinessException("Permissoes de MASTER nao podem ser alteradas.");
        }

        List<Permission> permissions = permissionRepository.findByNameIn(permissionNames);
        if (permissions.size() != permissionNames.size()) {
            throw new BusinessException("Uma ou mais permissoes informadas nao existem.");
        }

        user.setPermissions(new HashSet<>(permissions));
        return userRepository.save(user);
    }

    public List<Permission> listAllPermissions() {
        return permissionRepository.findAll();
    }

    private Set<Permission> getDefaultPermissions(UserLevel level) {
        Set<Permission> perms = new HashSet<>();
        if (level == UserLevel.MASTER) {
            perms.addAll(permissionRepository.findAll());
        } else if (level == UserLevel.ADMIN) {
            List.of("CREATE_USER", "VIEW_USERS", "EDIT_USER", "CREATE_ROUTINE",
                    "VIEW_ROUTINES", "DELEGATE_ROUTINE", "MANAGE_PROJECTS")
                    .forEach(name -> permissionRepository.findByName(name).ifPresent(perms::add));
        } else {
            List.of("VIEW_ROUTINES", "UPDATE_ACTION_STATUS")
                    .forEach(name -> permissionRepository.findByName(name).ifPresent(perms::add));
        }
        return perms;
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

    private <E extends Enum<E>> E parseEnum(Class<E> enumClass, String value, String errorMsg) {
        try {
            return Enum.valueOf(enumClass, value.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BusinessException(errorMsg);
        }
    }
}
