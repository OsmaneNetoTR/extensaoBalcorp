INSERT INTO permissions (name, description) VALUES ('VIEW_LOGS', 'Visualizar logs do sistema');

INSERT INTO user_permissions (user_id, permission_id)
SELECT u.id, p.id
FROM users u
CROSS JOIN permissions p
WHERE u.level = 'MASTER' AND p.name = 'VIEW_LOGS'
AND NOT EXISTS (
    SELECT 1 FROM user_permissions up WHERE up.user_id = u.id AND up.permission_id = p.id
);
