package com.balcorp.routinemanager.service;

import com.balcorp.routinemanager.enums.DelegationStatus;
import com.balcorp.routinemanager.model.Routine;
import com.balcorp.routinemanager.model.RoutineDelegation;
import com.balcorp.routinemanager.model.User;
import com.balcorp.routinemanager.repository.RoutineDelegationRepository;
import com.balcorp.routinemanager.repository.RoutineRepository;
import com.balcorp.routinemanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DelegationService {

    private final RoutineDelegationRepository delegationRepository;
    private final RoutineRepository routineRepository;
    private final UserRepository userRepository;

    @Transactional
    public RoutineDelegation delegate(Long routineId, Long employeeId, User currentUser) {
        Routine routine = routineRepository.findById(routineId)
                .orElseThrow(() -> new RuntimeException("Rotina nao encontrada."));

        Long companyId = currentUser.getCompany().getId();
        if (!routine.getProject().getCreator().getCompany().getId().equals(companyId)) {
            throw new RuntimeException("Acesso negado a esta rotina.");
        }

        User employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Funcionario nao encontrado."));

        if (!employee.getCompany().getId().equals(companyId)) {
            throw new RuntimeException("Funcionario nao pertence a sua empresa.");
        }

        RoutineDelegation delegation = new RoutineDelegation();
        delegation.setRoutine(routine);
        delegation.setEmployee(employee);
        delegation.setProgressStatus(DelegationStatus.NOT_STARTED);
        delegation.setProgressPercentage(0f);
        return delegationRepository.save(delegation);
    }

    @Transactional
    public RoutineDelegation updateProgress(Long delegationId, Float percentage, String status, User currentUser) {
        RoutineDelegation delegation = delegationRepository.findById(delegationId)
                .orElseThrow(() -> new RuntimeException("Delegacao nao encontrada."));

        Long companyId = currentUser.getCompany().getId();
        boolean isEmployee = delegation.getEmployee().getId().equals(currentUser.getId());
        boolean isSameCompany = delegation.getRoutine().getProject().getCreator().getCompany().getId().equals(companyId);
        if (!isEmployee && !isSameCompany) {
            throw new RuntimeException("Acesso negado a esta delegacao.");
        }

        delegation.setProgressPercentage(percentage);
        if (status != null) {
            try {
                delegation.setProgressStatus(DelegationStatus.valueOf(status.toUpperCase()));
            } catch (IllegalArgumentException e) {
                throw new RuntimeException("Status de delegacao invalido.");
            }
        }
        return delegationRepository.save(delegation);
    }

    public List<RoutineDelegation> getMyDelegations(Long employeeId) {
        return delegationRepository.findByEmployeeId(employeeId);
    }
}
