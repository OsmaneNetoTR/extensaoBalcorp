-- Sprint 3: Seed de permissoes e atribuicoes por nivel

INSERT INTO permissions (name, description) VALUES ('CREATE_USER', 'Criar novos usuarios');
INSERT INTO permissions (name, description) VALUES ('VIEW_USERS', 'Visualizar lista de usuarios');
INSERT INTO permissions (name, description) VALUES ('CREATE_ROUTINE', 'Criar rotinas');
INSERT INTO permissions (name, description) VALUES ('VIEW_ROUTINES', 'Visualizar rotinas');
INSERT INTO permissions (name, description) VALUES ('DELEGATE_ROUTINE', 'Delegar rotinas a funcionarios');
INSERT INTO permissions (name, description) VALUES ('UPDATE_ACTION_STATUS', 'Atualizar status de acoes');
INSERT INTO permissions (name, description) VALUES ('MANAGE_PROJECTS', 'Criar e gerenciar projetos');

-- MASTER (Carlos, id=1) recebe todas as permissoes
INSERT INTO user_permissions (user_id, permission_id) VALUES (1, 1);
INSERT INTO user_permissions (user_id, permission_id) VALUES (1, 2);
INSERT INTO user_permissions (user_id, permission_id) VALUES (1, 3);
INSERT INTO user_permissions (user_id, permission_id) VALUES (1, 4);
INSERT INTO user_permissions (user_id, permission_id) VALUES (1, 5);
INSERT INTO user_permissions (user_id, permission_id) VALUES (1, 6);
INSERT INTO user_permissions (user_id, permission_id) VALUES (1, 7);

-- ADMIN (Ana, id=2) recebe permissoes de gerenciamento
INSERT INTO user_permissions (user_id, permission_id) VALUES (2, 1);
INSERT INTO user_permissions (user_id, permission_id) VALUES (2, 2);
INSERT INTO user_permissions (user_id, permission_id) VALUES (2, 3);
INSERT INTO user_permissions (user_id, permission_id) VALUES (2, 4);
INSERT INTO user_permissions (user_id, permission_id) VALUES (2, 5);

-- EMPLOYEE (Joao, id=3) recebe permissoes basicas
INSERT INTO user_permissions (user_id, permission_id) VALUES (3, 4);
INSERT INTO user_permissions (user_id, permission_id) VALUES (3, 6);
