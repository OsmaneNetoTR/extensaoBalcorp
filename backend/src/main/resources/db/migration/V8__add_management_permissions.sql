-- Sprint 2: Novas permissoes para gestao de usuarios
INSERT INTO permissions (name, description) VALUES ('EDIT_USER', 'Editar dados de usuarios');
INSERT INTO permissions (name, description) VALUES ('MANAGE_USER_STATUS', 'Bloquear ou ativar usuarios');
INSERT INTO permissions (name, description) VALUES ('MANAGE_PERMISSIONS', 'Gerenciar permissoes individuais de usuarios');

-- Atribuir novas permissoes ao MASTER (Carlos)
INSERT INTO user_permissions (user_id, permission_id)
SELECT u.id, p.id FROM users u, permissions p
WHERE u.level = 'MASTER' AND p.name IN ('EDIT_USER', 'MANAGE_USER_STATUS', 'MANAGE_PERMISSIONS');

-- Atribuir EDIT_USER ao ADMIN (Ana)
INSERT INTO user_permissions (user_id, permission_id)
SELECT u.id, p.id FROM users u, permissions p
WHERE u.level = 'ADMIN' AND p.name = 'EDIT_USER';
