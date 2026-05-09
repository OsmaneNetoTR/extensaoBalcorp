package com.balcorp.routinemanager.repository;

import com.balcorp.routinemanager.enums.UserStatus;
import com.balcorp.routinemanager.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByCpf(String cpf);

    List<User> findByCompanyId(Long companyId);

    boolean existsByEmail(String email);

    boolean existsByCpf(String cpf);

    long countByCompanyId(Long companyId);

    long countByCompanyIdAndStatus(Long companyId, UserStatus status);
}
