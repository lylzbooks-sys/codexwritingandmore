# Project memory

## Product intent & audience

- Community platform for writers, artists, and readers with cross-community collaboration as a stated goal.
- Users have roles (`writer`, `artist`, `reader`) stored on `profiles`, plus a bio column; roles shape both content and identity/gamification.
- Social features: Community Feed, user discovery via clickable profiles, XP/level gamification ("Home Base" with Achievement Bar).

## Brand personality & voice

- Warm, encouraging community tone; playful but polished rank titles (e.g., "Novice Scribe", "Grand Bibliophile").
- Friendly empty states ("hasn't written a bio yet") and low-stakes placeholder interactions ("coming soon" toasts) keep UX approachable.

## Visual design & UX direction

- Tailwind CSS + lucide-react icons (per template constraints; avoid adding other UI/icon packages).
- Role color system: Writer = Amber, Artist = Blue/Sky, Reader = Green/Emerald, Hybrid = Rose. Roles also get a color theme reused across badges, modal headers, and progress bars.
- Feed posts prominently show a colored role badge next to the username plus a rank chip with trophy icon.
- Public Profile presented as a modal: colored role header strip, large avatar, name, role badge, rank chip, XP total, level, animated XP progress bar with "X XP to next rank" hint, bio, and a Collaborate button.
- Home Base Achievement Bar is role-aware: "Level N [Role]" label above dynamic rank name; sidebar ladder card reflects the user's role tier progression.

## Decisions, constraints & rationale

- Ranks are a 5-tier ladder per role (Writer: Novice Scribe → Grand Loremaster; Artist: Apprentice Illustrator → Grand Visionary; Reader: Page Turner → Grand Bibliophile; Hybrid: Rookie Hybrid → Grand Polymath), implemented as a shared module so rank logic/theme is reused across feed, profile, and Home Base.
- Hybrid role ladder exists to cover users with multiple roles.
- XP progress bar animates and communicates distance to next rank.
- Collaborate button intentionally non-functional for now: shows a "Coming Soon" toast.
- Backed by Supabase; `bio` added to `profiles` (text, default empty) and `social_updates_with_profile` view extended to include poster bio.
- Usernames in feed are clickable entry points to the Public Profile modal.

## Open questions & assumptions

- Assume Supabase auth/RLS is in place for profile data (no credentials stored here).
- XP sources and leveling math beyond the tier thresholds are not yet defined.
- Collaborate feature's eventual behavior (messaging? project invites?) undefined — placeholder toast only.
- Hybrid role trigger condition (how a user becomes hybrid) is assumed from existing role logic but not confirmed.
- Whether Public Profile should also be a standalone page (currently modal-only) is undecided.