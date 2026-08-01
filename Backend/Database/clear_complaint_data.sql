-- Clears all complaint-related data while preserving users, passwords and logins.
BEGIN;

DELETE FROM status_history;
DELETE FROM user_complaints;
DELETE FROM complaints;

COMMIT;
