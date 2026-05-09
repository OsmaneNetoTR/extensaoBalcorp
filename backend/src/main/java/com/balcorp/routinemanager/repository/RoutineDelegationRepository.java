package com.balcorp.routinemanager.repository;

import com.balcorp.routinemanager.model.RoutineDelegation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface RoutineDelegationRepository extends JpaRepository<RoutineDelegation, Long> {
    List<RoutineDelegation> findByEmployeeId(Long employeeId);
    List<RoutineDelegation> findByRoutineId(Long routineId);

    @Query("SELECT d.employee.name, COUNT(d) FROM RoutineDelegation d WHERE d.routine.project.creator.company.id = :companyId AND d.progressStatus = com.balcorp.routinemanager.enums.DelegationStatus.COMPLETED GROUP BY d.employee.name ORDER BY COUNT(d) DESC")
    List<Object[]> findTopEmployeesByCompany(Long companyId);
}
