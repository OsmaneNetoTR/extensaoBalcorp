package com.balcorp.routinemanager.policy;

import com.balcorp.routinemanager.enums.UserLevel;
import com.balcorp.routinemanager.model.Permission;
import com.balcorp.routinemanager.repository.PermissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class DefaultPermissionPolicy {

    private final PermissionRepository permissionRepository;

    public Set<Permission> permissionsFor(UserLevel level) {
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
}
