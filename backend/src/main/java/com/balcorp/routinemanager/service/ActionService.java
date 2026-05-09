package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.dto.request.ActionCreateRequest;
import com.balcorp.routinemanager.enums.ActionStatus;
import com.balcorp.routinemanager.model.Action;
import com.balcorp.routinemanager.model.Routine;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.repository.ActionRepository;
import com.balcorp.routinemanager.repository.RoutineRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ActionService {

    private final ActionRepository actionRepository;
    private final RoutineRepository routineRepository;

    @Transactional
    public Action create(Long routineId, ActionCreateRequest request, User currentUser) {
        Routine routine = routineRepository.findById(routineId)
                .orElseThrow(() -> new RuntimeException("Rotina nao encontrada."));

        if (!routine.getProject().getCreator().getCompany().getId().equals(currentUser.getCompany().getId())) {
            throw new RuntimeException("Acesso negado a esta rotina.");
        }

        Action action = new Action();
        action.setName(request.getName());
        action.setCompletionDefinition(request.getCompletionDefinition());
        action.setStatus(ActionStatus.PENDING);
        action.setRoutine(routine);
        action.setCreator(currentUser);
        return actionRepository.save(action);
    }

    public List<Action> listByRoutine(Long routineId, Long companyId) {
        Routine routine = routineRepository.findById(routineId)
                .orElseThrow(() -> new RuntimeException("Rotina nao encontrada."));
        if (!routine.getProject().getCreator().getCompany().getId().equals(companyId)) {
            throw new RuntimeException("Acesso negado a esta rotina.");
        }
        return actionRepository.findByRoutineId(routineId);
    }

    @Transactional
    public Action updateStatus(Long actionId, String status, Long companyId) {
        Action action = actionRepository.findById(actionId)
                .orElseThrow(() -> new RuntimeException("Acao nao encontrada."));
        if (!action.getRoutine().getProject().getCreator().getCompany().getId().equals(companyId)) {
            throw new RuntimeException("Acesso negado a esta acao.");
        }
        try {
            action.setStatus(ActionStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Status de acao invalido.");
        }
        return actionRepository.save(action);
    }
}
