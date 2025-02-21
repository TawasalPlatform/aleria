BEGIN;

ALTER TABLE workspaces RENAME TO workflows;
ALTER TABLE steps RENAME COLUMN workspace_id TO workflow_id;
UPDATE messages SET role = 'workflow_completed' WHERE role = 'workspace_completed';

COMMIT;
