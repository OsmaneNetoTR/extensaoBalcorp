package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.dto.request.RoutineCreateRequest;
import com.balcorp.routinemanager.enums.Priority;
import com.balcorp.routinemanager.enums.RoutineStatus;
import com.balcorp.routinemanager.model.Project;
import com.balcorp.routinemanager.model.Routine;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.repository.ProjectRepository;
import com.balcorp.routinemanager.repository.RoutineRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RoutineService {

    private final RoutineRepository routineRepository;
    private final ProjectRepository projectRepository;

    @Transactional
    public Routine create(RoutineCreateRequest request, User currentUser) {
        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new RuntimeException("Projeto nao encontrado."));

        if (!project.getCreator().getCompany().getId().equals(currentUser.getCompany().getId())) {
            throw new RuntimeException("Voce nao pode criar rotinas em projetos de outra empresa.");
        }

        Routine routine = new Routine();
        routine.setName(request.getName());
        routine.setProject(project);
        routine.setCreator(currentUser);
        routine.setStatus(RoutineStatus.PENDING);
        try {
            routine.setPriority(request.getPriority() != null ?
                    Priority.valueOf(request.getPriority().toUpperCase()) : Priority.MEDIUM);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Prioridade invalida.");
        }
        routine.setRecurring(request.getRecurring() != null ? request.getRecurring() : false);
        routine.setRecurrenceRule(request.getRecurrenceRule());

        if (request.getDeadline() != null && !request.getDeadline().isBlank()) {
            routine.setDeadline(LocalDateTime.parse(request.getDeadline()));
        }

        return routineRepository.save(routine);
    }

    public List<Routine> listByCompany(Long companyId) {
        return routineRepository.findByCompanyId(companyId);
    }

    public Routine findById(Long id) {
        return routineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rotina nao encontrada."));
    }

    public Routine findByIdAndCompany(Long id, Long companyId) {
        Routine routine = findById(id);
        if (!routine.getProject().getCreator().getCompany().getId().equals(companyId)) {
            throw new RuntimeException("Acesso negado a esta rotina.");
        }
        return routine;
    }

    @Transactional
    public Routine updateStatus(Long id, String status, Long companyId) {
        Routine routine = findByIdAndCompany(id, companyId);
        try {
            routine.setStatus(RoutineStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Status de rotina invalido.");
        }
        return routineRepository.save(routine);
    }
}
