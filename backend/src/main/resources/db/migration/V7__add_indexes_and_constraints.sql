-- Indexes em foreign keys para evitar full table scans
CREATE INDEX idx_users_company_id ON users(company_id);
CREATE INDEX idx_projects_creator_id ON projects(creator_id);
CREATE INDEX idx_routines_project_id ON routines(project_id);
CREATE INDEX idx_routines_creator_id ON routines(creator_id);
CREATE INDEX idx_actions_routine_id ON actions(routine_id);
CREATE INDEX idx_actions_creator_id ON actions(creator_id);
CREATE INDEX idx_tags_creator_id ON tags(creator_id);
CREATE INDEX idx_delegations_routine_id ON routine_delegations(routine_id);
CREATE INDEX idx_delegations_employee_id ON routine_delegations(employee_id);
CREATE INDEX idx_system_logs_user_id ON system_logs(user_id);
CREATE INDEX idx_system_logs_created_at ON system_logs(created_at);

-- CHECK constraints em colunas de enum
ALTER TABLE users ADD CONSTRAINT chk_users_level CHECK (level IN ('MASTER', 'ADMIN', 'EMPLOYEE'));
ALTER TABLE users ADD CONSTRAINT chk_users_status CHECK (status IN ('ACTIVE', 'BLOCKED', 'INACTIVE'));
ALTER TABLE routines ADD CONSTRAINT chk_routines_status CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'));
ALTER TABLE routines ADD CONSTRAINT chk_routines_priority CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'));
ALTER TABLE actions ADD CONSTRAINT chk_actions_status CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'));
ALTER TABLE routine_delegations ADD CONSTRAINT chk_delegations_status CHECK (progress_status IN ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED'));
