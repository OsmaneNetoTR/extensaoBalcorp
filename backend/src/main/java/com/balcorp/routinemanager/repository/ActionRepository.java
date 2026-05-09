package com.balcorp.routinemanager.repository;

import com.balcorp.routinemanager.model.Action;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ActionRepository extends JpaRepository<Action, Long> {
    List<Action> findByRoutineId(Long routineId);
}
