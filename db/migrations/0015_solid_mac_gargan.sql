BEGIN;

UPDATE chats SET chat_kind = 'workflow' WHERE chat_kind = 'workspace';

COMMIT;

