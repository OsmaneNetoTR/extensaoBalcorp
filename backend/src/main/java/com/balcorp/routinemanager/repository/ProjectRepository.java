package com.balcorp.routinemanager.repository;

import com.balcorp.routinemanager.model.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    @Query("SELECT p FROM Project p WHERE p.creator.company.id = :companyId")
    List<Project> findByCompanyId(Long companyId);

    @Query("SELECT COUNT(r) FROM Routine r WHERE r.project.id = :projectId AND r.status NOT IN (com.balcorp.routinemanager.enums.RoutineStatus.COMPLETED, com.balcorp.routinemanager.enums.RoutineStatus.CANCELLED)")
    long countActiveRoutines(Long projectId);
}
