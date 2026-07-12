UPDATE room_members rm
SET role = CASE
  WHEN r.created_by = rm.user_id THEN 'editor'
  WHEN rm.role IN ('edit', 'editor', 'admin') THEN 'editor'
  WHEN rm.role IN ('view', 'viewer') THEN 'viewer'
  WHEN rm.role NOT IN ('viewer', 'editor', 'admin') THEN 'viewer'
  ELSE rm.role
END
FROM rooms r
WHERE r.id = rm.room_id;
