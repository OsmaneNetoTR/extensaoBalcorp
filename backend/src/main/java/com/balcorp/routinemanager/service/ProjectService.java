package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.exception.BusinessException;
import com.balcorp.routinemanager.exception.ForbiddenException;
import com.balcorp.routinemanager.exception.ResourceNotFoundException;
import com.balcorp.routinemanager.model.Project;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProjectService {

    private final ProjectRepository projectRepository;

    public List<Project> listByCompany(Long companyId) {
        return projectRepository.findByCompanyId(companyId);
    }

    public Project findByIdAndCompany(Long id, Long companyId) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Projeto nao encontrado."));
        if (!project.getCreator().getCompany().getId().equals(companyId)) {
            throw new ForbiddenException("Acesso negado a este projeto.");
        }
        return project;
    }

    @Transactional
    public Project create(String name, User currentUser) {
        Project project = new Project();
        project.setName(name);
        project.setCreator(currentUser);
        return projectRepository.save(project);
    }

    @Transactional
    public Project update(Long id, String name, User currentUser) {
        Project project = findByIdAndCompany(id, currentUser.getCompany().getId());
        project.setName(name);
        return projectRepository.save(project);
    }

    @Transactional
    public void delete(Long id, User currentUser) {
        Project project = findByIdAndCompany(id, currentUser.getCompany().getId());
        long activeCount = projectRepository.countActiveRoutines(id);
        if (activeCount > 0) {
            throw new BusinessException("Projeto possui " + activeCount + " rotina(s) ativa(s) e nao pode ser excluido.");
        }
        projectRepository.delete(project);
    }
}
