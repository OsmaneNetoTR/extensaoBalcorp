package com.balcorp.routinemanager.repository;

import com.balcorp.routinemanager.model.Company;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository extends JpaRepository<Company, Long> {
}
