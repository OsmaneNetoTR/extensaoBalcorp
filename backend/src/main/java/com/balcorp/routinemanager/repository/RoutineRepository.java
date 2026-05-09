package com.balcorp.routinemanager.repository;

import com.balcorp.routinemanager.model.Routine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface RoutineRepository extends JpaRepository<Routine, Long> {

    @Query("SELECT r FROM Routine r WHERE r.project.creator.company.id = :companyId ORDER BY r.createdAt DESC")
    List<Routine> findByCompanyId(Long companyId);

    List<Routine> findByProjectId(Long projectId);
}
