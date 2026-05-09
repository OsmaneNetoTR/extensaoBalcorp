-- Sprint 4: Seed de projetos, rotinas, tags, delegacoes e acoes

-- Projetos da Balcorp
INSERT INTO projects (creator_id, name, created_at, updated_at)
VALUES (1, 'Sistema de Gestao Interna', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO projects (creator_id, name, created_at, updated_at)
VALUES (2, 'Automacao de Processos', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Rotinas
INSERT INTO routines (project_id, creator_id, name, status, priority, recurring, recurrence_rule, deadline, created_at, updated_at)
VALUES (1, 1, 'Backup Diario', 'PENDING', 'HIGH', TRUE, 'DIARIO', NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO routines (project_id, creator_id, name, status, priority, recurring, recurrence_rule, deadline, created_at, updated_at)
VALUES (2, 2, 'Relatorio Semanal', 'IN_PROGRESS', 'MEDIUM', TRUE, 'SEMANAL', NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO routines (project_id, creator_id, name, status, priority, recurring, recurrence_rule, deadline, created_at, updated_at)
VALUES (1, 1, 'Auditoria Mensal', 'PENDING', 'HIGH', TRUE, 'MENSAL', NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO routines (project_id, creator_id, name, status, priority, recurring, recurrence_rule, deadline, created_at, updated_at)
VALUES (2, 2, 'Treinamento de Equipe', 'COMPLETED', 'MEDIUM', FALSE, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO routines (project_id, creator_id, name, status, priority, recurring, recurrence_rule, deadline, created_at, updated_at)
VALUES (1, 2, 'Atualizacao de Catalogo', 'PENDING', 'LOW', FALSE, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Tags
INSERT INTO tags (creator_id, name, color, created_at) VALUES (1, 'Urgente', '#FF0000', CURRENT_TIMESTAMP);
INSERT INTO tags (creator_id, name, color, created_at) VALUES (2, 'Financeiro', '#0000FF', CURRENT_TIMESTAMP);
INSERT INTO tags (creator_id, name, color, created_at) VALUES (1, 'Marketing', '#00FF00', CURRENT_TIMESTAMP);

-- Associacao rotina-tags
INSERT INTO routine_tags (routine_id, tag_id) VALUES (1, 1);
INSERT INTO routine_tags (routine_id, tag_id) VALUES (2, 2);
INSERT INTO routine_tags (routine_id, tag_id) VALUES (3, 1);
INSERT INTO routine_tags (routine_id, tag_id) VALUES (5, 3);

-- Delegacoes (todas para Joao, id=3, funcionario)
INSERT INTO routine_delegations (routine_id, employee_id, progress_status, progress_percentage) VALUES (1, 3, 'NOT_STARTED', 0);
INSERT INTO routine_delegations (routine_id, employee_id, progress_status, progress_percentage) VALUES (2, 3, 'IN_PROGRESS', 50);
INSERT INTO routine_delegations (routine_id, employee_id, progress_status, progress_percentage) VALUES (3, 3, 'COMPLETED', 100);

-- Acoes
INSERT INTO actions (routine_id, creator_id, name, completion_definition, status, created_at, updated_at)
VALUES (1, 1, 'Executar script de backup', 'Rodar script no servidor principal', 'PENDING', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO actions (routine_id, creator_id, name, completion_definition, status, created_at, updated_at)
VALUES (1, 1, 'Verificar integridade dos arquivos', 'Checar logs de backup', 'PENDING', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO actions (routine_id, creator_id, name, completion_definition, status, created_at, updated_at)
VALUES (2, 2, 'Gerar relatorio financeiro', 'Exportar dados do ERP', 'COMPLETED', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO actions (routine_id, creator_id, name, completion_definition, status, created_at, updated_at)
VALUES (2, 2, 'Enviar relatorio ao gestor', 'Enviar por e-mail ao Master', 'PENDING', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO actions (routine_id, creator_id, name, completion_definition, status, created_at, updated_at)
VALUES (3, 1, 'Revisar logs de acesso', 'Checar registros de login e logout', 'PENDING', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO actions (routine_id, creator_id, name, completion_definition, status, created_at, updated_at)
VALUES (3, 1, 'Emitir relatorio de auditoria', 'Gerar documento com achados', 'PENDING', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
