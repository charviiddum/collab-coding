CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,

  system_role TEXT NOT NULL
  DEFAULT 'user'
  CHECK (system_role IN ('user', 'admin'))
);

CREATE TABLE IF NOT EXISTS rooms (
  id SERIAL PRIMARY KEY,

  name TEXT NOT NULL,

  created_by INTEGER NOT NULL
  REFERENCES users(id)
  ON DELETE CASCADE,

  invite_token TEXT NOT NULL UNIQUE,

  code TEXT NOT NULL DEFAULT '',

  password_hash TEXT
);

CREATE TABLE IF NOT EXISTS room_members (
  room_id INTEGER
  REFERENCES rooms(id)
  ON DELETE CASCADE,

  user_id INTEGER
  REFERENCES users(id)
  ON DELETE CASCADE,

  role TEXT NOT NULL
  CHECK (role IN ('viewer', 'editor')),

  PRIMARY KEY (room_id, user_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,

  room_id INTEGER
  REFERENCES rooms(id)
  ON DELETE CASCADE,

  user_id INTEGER
  REFERENCES users(id)
  ON DELETE CASCADE,

  content TEXT NOT NULL,

  reply_to_id INTEGER
  REFERENCES messages(id)
  ON DELETE SET NULL,

  created_at TIMESTAMPTZ NOT NULL
  DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_room_members_user
ON room_members(user_id);

CREATE INDEX IF NOT EXISTS idx_messages_room_created_at
ON messages(room_id, created_at DESC);