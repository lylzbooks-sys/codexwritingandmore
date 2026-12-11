
-- Bio for public profiles
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS bio text NOT NULL DEFAULT '';

-- Recreate feed view with bio
CREATE OR REPLACE VIEW social_updates_with_profile AS
  SELECT
    su.id,
    su.user_id,
    su.content,
    su.created_at,
    p.username,
    p.role,
    p.xp,
    p.rank,
    p.bio
  FROM social_updates su
  LEFT JOIN profiles p ON p.id = su.user_id;

GRANT SELECT ON social_updates_with_profile TO authenticated;
