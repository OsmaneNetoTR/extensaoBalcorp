-- Sprint 1: Seed data - Empresa Balcorp e usuarios iniciais
-- Senha de todos os usuarios: 123456 (BCrypt hash)

INSERT INTO companies (name, created_at, updated_at)
VALUES ('Balcorp', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO users (company_id, name, cpf, email, password_hash, level, status, created_at, updated_at)
VALUES (1, 'Carlos Silva', '12345678900', 'carlos@balcorp.com',
        '$2a$10$vP9KrThP0gBttIipQYuKHuvypPRj.0A5Y1qaV4.HsoxXmKmEqT.lu',
        'MASTER', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO users (company_id, name, cpf, email, password_hash, level, status, created_at, updated_at)
VALUES (1, 'Ana Pereira', '98765432100', 'ana@balcorp.com',
        '$2a$10$vP9KrThP0gBttIipQYuKHuvypPRj.0A5Y1qaV4.HsoxXmKmEqT.lu',
        'ADMIN', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO users (company_id, name, cpf, email, password_hash, level, status, created_at, updated_at)
VALUES (1, 'Joao Souza', '11122233344', 'joao@balcorp.com',
        '$2a$10$vP9KrThP0gBttIipQYuKHuvypPRj.0A5Y1qaV4.HsoxXmKmEqT.lu',
        'EMPLOYEE', 'ACTIVE', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
