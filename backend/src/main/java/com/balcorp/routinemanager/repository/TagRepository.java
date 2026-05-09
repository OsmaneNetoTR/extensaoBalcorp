package com.balcorp.routinemanager.repository;

import com.balcorp.routinemanager.model.Tag;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TagRepository extends JpaRepository<Tag, Long> {
}
