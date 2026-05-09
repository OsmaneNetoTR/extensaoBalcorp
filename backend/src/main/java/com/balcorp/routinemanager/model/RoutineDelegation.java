package com.balcorp.routinemanager.model;

import com.balcorp.routinemanager.enums.DelegationStatus;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "routine_delegations",
    uniqueConstraints = @UniqueConstraint(columnNames = {"routine_id", "employee_id"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class RoutineDelegation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "routine_id", nullable = false)
    private Routine routine;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employee_id", nullable = false)
    private User employee;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private DelegationStatus progressStatus = DelegationStatus.NOT_STARTED;

    @Column(nullable = false)
    private Float progressPercentage = 0f;
}
