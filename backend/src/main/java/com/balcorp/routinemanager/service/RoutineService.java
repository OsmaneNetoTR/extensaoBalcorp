package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.dto.request.RoutineCreateRequest;
import com.balcorp.routinemanager.enums.Priority;
import com.balcorp.routinemanager.enums.RoutineStatus;
import com.balcorp.routinemanager.exception.BusinessException;
import com.balcorp.routinemanager.exception.ForbiddenException;
import com.balcorp.routinemanager.exception.ResourceNotFoundException;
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
                .orElseThrow(() -> new ResourceNotFoundException("Projeto nao encontrado."));

        if (!project.getCreator().getCompany().getId().equals(currentUser.getCompany().getId())) {
            throw new ForbiddenException("Voce nao pode criar rotinas em projetos de outra empresa.");
        }

        Routine routine = new Routine();
        routine.setName(request.getName());
        routine.setProject(project);
        routine.setCreator(currentUser);
        routine.setStatus(RoutineStatus.PENDING);
        routine.setPriority(request.getPriority() != null ?
                parseEnum(Priority.class, request.getPriority(), "Prioridade invalida.") : Priority.MEDIUM);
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
                .orElseThrow(() -> new ResourceNotFoundException("Rotina nao encontrada."));
    }

    public Routine findByIdAndCompany(Long id, Long companyId) {
        Routine routine = findById(id);
        if (!routine.getProject().getCreator().getCompany().getId().equals(companyId)) {
            throw new ForbiddenException("Acesso negado a esta rotina.");
        }
        return routine;
    }

    @Transactional
    public Routine updateStatus(Long id, String status, Long companyId) {
        Routine routine = findByIdAndCompany(id, companyId);
        routine.setStatus(parseEnum(RoutineStatus.class, status, "Status de rotina invalido."));
        return routineRepository.save(routine);
    }

    @Transactional
    public Routine update(Long id, String name, Long projectId, String priority,
                          String deadline, Boolean recurring, String recurrenceRule, User currentUser) {
        Routine routine = findByIdAndCompany(id, currentUser.getCompany().getId());

        if (name != null && !name.isBlank()) {
            routine.setName(name);
        }
        if (projectId != null) {
            Project project = projectRepository.findById(projectId)
                    .orElseThrow(() -> new ResourceNotFoundException("Projeto nao encontrado."));
            if (!project.getCreator().getCompany().getId().equals(currentUser.getCompany().getId())) {
                throw new ForbiddenException("Projeto nao pertence a sua empresa.");
            }
            routine.setProject(project);
        }
        if (priority != null) {
            routine.setPriority(parseEnum(Priority.class, priority, "Prioridade invalida."));
        }
        if (deadline != null) {
            routine.setDeadline(deadline.isBlank() ? null : LocalDateTime.parse(deadline));
        }
        if (recurring != null) {
            routine.setRecurring(recurring);
        }
        if (recurrenceRule != null) {
            routine.setRecurrenceRule(recurrenceRule);
        }

        return routineRepository.save(routine);
    }

    @Transactional
    public void delete(Long id, User currentUser) {
        Routine routine = findByIdAndCompany(id, currentUser.getCompany().getId());
        routineRepository.delete(routine);
    }

    private <E extends Enum<E>> E parseEnum(Class<E> enumClass, String value, String errorMsg) {
        try {
            return Enum.valueOf(enumClass, value.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BusinessException(errorMsg);
        }
    }
}
