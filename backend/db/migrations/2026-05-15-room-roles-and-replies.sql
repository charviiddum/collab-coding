ALTER TABLE room_members
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'edit';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'room_members_role_check'
  ) THEN
    ALTER TABLE room_members
      ADD CONSTRAINT room_members_role_check
      CHECK (role IN ('view', 'edit'));
  END IF;
END $$;

ALTER TABLE messages
  ADD COLUMN IF NOT EXISTS reply_to_id INTEGER;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'messages_reply_to_id_fkey'
  ) THEN
    ALTER TABLE messages
      ADD CONSTRAINT messages_reply_to_id_fkey
      FOREIGN KEY (reply_to_id)
      REFERENCES messages(id)
      ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_messages_room_created_at
  ON messages (room_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_room_members_user
  ON room_members (user_id);
