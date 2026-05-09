package com.balcorp.routinemanager.repository;

import com.balcorp.routinemanager.enums.RoutineStatus;
import com.balcorp.routinemanager.enums.Priority;
import com.balcorp.routinemanager.model.Routine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDateTime;
import java.util.List;

public interface RoutineRepository extends JpaRepository<Routine, Long> {

    @Query("SELECT r FROM Routine r WHERE r.project.creator.company.id = :companyId ORDER BY r.createdAt DESC")
    List<Routine> findByCompanyId(Long companyId);

    List<Routine> findByProjectId(Long projectId);

    long countByProjectCreatorCompanyId(Long companyId);

    long countByProjectCreatorCompanyIdAndStatus(Long companyId, RoutineStatus status);

    @Query("SELECT r.priority, COUNT(r) FROM Routine r WHERE r.project.creator.company.id = :companyId GROUP BY r.priority")
    List<Object[]> countByCompanyGroupByPriority(Long companyId);

    @Query("SELECT COUNT(r) FROM Routine r WHERE r.project.creator.company.id = :companyId AND r.deadline < :now AND r.status NOT IN (com.balcorp.routinemanager.enums.RoutineStatus.COMPLETED, com.balcorp.routinemanager.enums.RoutineStatus.CANCELLED)")
    long countOverdue(Long companyId, LocalDateTime now);

    @Query("SELECT FUNCTION('FORMATDATETIME', r.updatedAt, 'yyyy-MM'), COUNT(r) FROM Routine r WHERE r.project.creator.company.id = :companyId AND r.status = com.balcorp.routinemanager.enums.RoutineStatus.COMPLETED AND r.updatedAt >= :since GROUP BY FUNCTION('FORMATDATETIME', r.updatedAt, 'yyyy-MM') ORDER BY FUNCTION('FORMATDATETIME', r.updatedAt, 'yyyy-MM')")
    List<Object[]> countCompletedPerMonth(Long companyId, LocalDateTime since);

    @Query("SELECT r FROM Routine r WHERE r.project.creator.company.id = :companyId AND (:status IS NULL OR r.status = :status) AND (:priority IS NULL OR r.priority = :priority) AND (:projectId IS NULL OR r.project.id = :projectId) AND (:from IS NULL OR r.createdAt >= :from) AND (:to IS NULL OR r.createdAt <= :to) ORDER BY r.createdAt DESC")
    List<Routine> findFiltered(Long companyId, RoutineStatus status, Priority priority, Long projectId, LocalDateTime from, LocalDateTime to);
}
