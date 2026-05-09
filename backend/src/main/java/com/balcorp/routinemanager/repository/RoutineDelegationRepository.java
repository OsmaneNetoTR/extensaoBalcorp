package com.balcorp.routinemanager.repository;

import com.balcorp.routinemanager.model.RoutineDelegation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RoutineDelegationRepository extends JpaRepository<RoutineDelegation, Long> {
    List<RoutineDelegation> findByEmployeeId(Long employeeId);
    List<RoutineDelegation> findByRoutineId(Long routineId);
}
