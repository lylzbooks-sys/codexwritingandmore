import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  PenLine, BookOpen, Palette, Layers,
  Zap, Trophy, Send, Loader2, Feather,
  Eye, Users, LogOut, Star, ChevronRight,
  MessageSquare, Home, X, Handshake, Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase, SocialUpdate } from '../lib/supabase';
import { getRankInfo, roleMeta, Role } from '../lib/ranks';

const ROLE_META: Record<string, { icon: typeof PenLine; label: string; dashPath: string; color: string }> = {
  writer:  { icon: PenLine,  label: 'Writer',  dashPath: '/dashboard/writer',  color: 'text-amber-400' },
  reader:  { icon: Eye,      label: 'Reader',  dashPath: '/dashboard/reader',  color: 'text-emerald-400' },
  artist:  { icon: Palette,  label: 'Artist',  dashPath: '/dashboard/artist',  color: 'text-sky-400' },
  hybrid:  { icon: Layers,   label: 'Hybrid',  dashPath: '/dashboard/hybrid',  color: 'text-rose-400' },
};

const ROLE_ICON: Record<string, typeof PenLine> = {
  writer: PenLine,
  reader: Eye,
  artist: Palette,
  hybrid: Layers,
};

const TIME_AGO = (iso: string) => {
  const secs = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (secs < 60) return 'just now';
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
  return `${Math.floor(secs / 86400)}d ago`;
};

// ─── Role badge ─────────────────────────────────────────────
function RoleBadge({ role, size = 'sm' }: { role: Role; size?: 'sm' | 'md' }) {
  const meta = roleMeta(role);
  if (!meta) return null;
  const Icon = ROLE_ICON[role!];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-semibold ${meta.bg} ${meta.border} ${meta.text} ${
        size === 'md' ? 'px-2.5 py-0.5 text-xs' : 'px-2 py-0.5 text-[10px]'
      }`}
    >
      <Icon className={size === 'md' ? 'w-3 h-3' : 'w-2.5 h-2.5'} />
      {meta.label}
    </span>
  );
}

// ─── Rank chip ──────────────────────────────────────────────
function RankChip({ rankName, role, size = 'sm' }: { rankName: string; role: Role; size?: 'sm' | 'md' }) {
  const meta = roleMeta(role);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium text-stone-400 bg-stone-800 border border-stone-700 ${
        size === 'md' ? 'px-2.5 py-0.5 text-xs' : 'px-2 py-0.5 text-[10px]'
      }`}
    >
      <Trophy className={`${meta?.text ?? 'text-stone-500'} ${size === 'md' ? 'w-3 h-3' : 'w-2.5 h-2.5'}`} />
      {rankName}
    </span>
  );
}

// ─── Avatar initials ────────────────────────────────────────
function Avatar({ name, role, size = 'md' }: { name: string; role?: Role; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass = size === 'sm' ? 'w-7 h-7 text-xs' : size === 'lg' ? 'w-16 h-16 text-xl' : 'w-9 h-9 text-sm';
  const initial = (name || '?')[0].toUpperCase();
  const meta = roleMeta(role ?? null);
  return (
    <div
      className={`${sizeClass} ${meta?.avatar ?? 'bg-stone-700 border-stone-600 text-stone-300'} border rounded-full flex items-center justify-center font-bold flex-shrink-0`}
    >
      {initial}
    </div>
  );
}

// ─── Public Profile Modal ───────────────────────────────────
function PublicProfileModal({ update, onClose }: { update: SocialUpdate; onClose: () => void }) {
  const { showToast } = useToast();
  const [collaborating, setCollaborating] = useState(false);
  const info = getRankInfo(update.xp, update.role);
  const meta = roleMeta(update.role);

  const handleCollaborate = () => {
    setCollaborating(true);
    showToast(`Collaboration with ${update.username ?? 'this user'} is coming soon!`);
    setTimeout(() => setCollaborating(false), 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-stone-900 border border-stone-700 rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Colored header strip */}
        <div className={`h-20 bg-gradient-to-r ${meta ? (update.role === 'writer' ? 'from-amber-500/30 via-amber-500/10' : update.role === 'artist' ? 'from-sky-500/30 via-sky-500/10' : 'from-emerald-500/30 via-emerald-500/10') : 'from-stone-700/40'} to-transparent relative`}>
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-lg bg-stone-900/60 hover:bg-stone-800 text-stone-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute -bottom-8 left-6">
            <Avatar name={update.username ?? 'A'} role={update.role} size="lg" />
          </div>
        </div>

        <div className="px-6 pt-12 pb-6">
          {/* Name + badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-bold text-white">{update.username ?? 'Anonymous'}</h2>
            <RoleBadge role={update.role} size="md" />
          </div>

          {/* Rank + XP */}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <RankChip rankName={info.tier.name} role={update.role} size="md" />
            <span className="text-xs text-stone-500 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" />
              {update.xp.toLocaleString()} XP — Level {info.level}
            </span>
          </div>

          {/* XP progress */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-stone-600">{info.tier.name}</span>
              {info.next ? (
                <span className="text-xs text-stone-600">{info.next.name}</span>
              ) : (
                <span className={`text-xs font-semibold ${meta?.text ?? 'text-stone-500'}`}>Max Rank</span>
              )}
            </div>
            <div className="h-2 bg-stone-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${meta ? 'bg-gradient-to-r from-amber-500 to-amber-400' : 'bg-stone-600'}`}
                style={{ width: `${info.pct}%` }}
              />
            </div>
            {info.next && (
              <p className="text-xs text-stone-700 mt-1">{info.xpForTier - info.xpIntoTier} XP to next rank</p>
            )}
          </div>

          {/* Bio */}
          <div className="mt-5">
            <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">About</p>
            <p className="text-sm text-stone-300 leading-relaxed">
              {update.bio?.trim() || <span className="text-stone-600 italic">This user hasn't written a bio yet.</span>}
            </p>
          </div>

          {/* Collaborate */}
          <button
            onClick={handleCollaborate}
            disabled={collaborating}
            className={`mt-6 w-full flex items-center justify-center gap-2 text-xs font-semibold py-2.5 rounded-lg transition-colors ${
              collaborating
                ? 'bg-stone-800 text-stone-500'
                : `${meta ? 'bg-amber-500 hover:bg-amber-400 text-stone-950' : 'bg-stone-700 hover:bg-stone-600 text-white'}`
            }`}
          >
            {collaborating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Handshake className="w-3.5 h-3.5" />}
            Collaborate
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Toast context ──────────────────────────────────────────
const ToastContext = React.createContext<{ showToast: (msg: string) => void }>({ showToast: () => {} });
export function useToast() {
  return React.useContext(ToastContext);
}

// ─── Update Card ────────────────────────────────────────────
function UpdateCard({ update, isOwn, onDelete, onProfile }: {
  update: SocialUpdate;
  isOwn: boolean;
  onDelete: (id: string) => void;
  onProfile: (u: SocialUpdate) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const RoleIcon = ROLE_ICON[update.role ?? ''] ?? Users;

  return (
    <article className="group bg-stone-900/60 border border-stone-800 hover:border-stone-700 rounded-xl p-4 transition-colors">
      <div className="flex gap-3">
        <Avatar name={update.username ?? 'A'} role={update.role} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => onProfile(update)}
              className="text-sm font-semibold text-white hover:text-amber-400 transition-colors"
            >
              {update.username ?? 'Anonymous'}
            </button>
            <RoleBadge role={update.role} />
            <RankChip rankName={update.rank} role={update.role} />
            <span className="text-xs text-stone-600 ml-auto flex-shrink-0">{TIME_AGO(update.created_at)}</span>
          </div>
          <p className="mt-1.5 text-sm text-stone-300 leading-relaxed whitespace-pre-wrap break-words">{update.content}</p>
        </div>
      </div>

      {isOwn && (
        <div className="mt-2.5 flex justify-end">
          {confirmDelete ? (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-stone-500">Delete this?</span>
              <button onClick={() => onDelete(update.id)} className="text-rose-400 hover:text-rose-300 font-semibold">Yes</button>
              <button onClick={() => setConfirmDelete(false)} className="text-stone-500 hover:text-white">No</button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="text-xs text-stone-700 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
}

// ─── Achievement Bar ────────────────────────────────────────
function AchievementBar({ xp, role }: { xp: number; role: Role }) {
  const info = getRankInfo(xp, role);
  const meta = roleMeta(role);
  const [animPct, setAnimPct] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setAnimPct(info.pct), 120);
    return () => clearTimeout(t);
  }, [info.pct]);

  return (
    <div className={`rounded-2xl border ${meta?.border ?? 'border-stone-700'} bg-gradient-to-r from-stone-900 to-stone-900/60 p-5 flex flex-col gap-3`}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${meta?.bg ?? 'bg-stone-800'} border ${meta?.border ?? 'border-stone-700'} flex items-center justify-center flex-shrink-0`}>
            <Trophy className={`w-5 h-5 ${meta?.text ?? 'text-stone-400'}`} />
          </div>
          <div>
            <p className="text-xs text-stone-500 font-medium uppercase tracking-wider">Level {info.level} {meta?.label ?? ''}</p>
            <p className={`text-base font-bold ${meta?.text ?? 'text-white'}`}>{info.tier.name}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 justify-end">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-lg font-bold text-white">{xp.toLocaleString()}</span>
            <span className="text-xs text-stone-500 font-medium">XP</span>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-stone-600">{info.tier.name}</span>
          {info.next ? (
            <span className="text-xs text-stone-600">{info.next.name}</span>
          ) : (
            <span className={`text-xs font-semibold ${meta?.text ?? 'text-amber-400'}`}>Max Rank</span>
          )}
        </div>
        <div className="h-2.5 bg-stone-800 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r from-amber-500 to-amber-400"
            style={{ width: `${animPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-stone-700">
            {info.next ? `${info.xpIntoTier} / ${info.xpForTier} XP this level` : 'Top rank reached'}
          </span>
          <span className="text-xs text-stone-600">{info.pct}%</span>
        </div>
      </div>
    </div>
  );
}

// ─── Main page ──────────────────────────────────────────────
export default function CommunityHome() {
  const { user, profile, signOut } = useAuth();
  const [updates, setUpdates] = useState<SocialUpdate[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [postText, setPostText] = useState('');
  const [posting, setPosting] = useState(false);
  const [profileModal, setProfileModal] = useState<SocialUpdate | null>(null);
  const [toast, setToast] = useState<{ msg: string; visible: boolean } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dashMeta = ROLE_META[profile?.role ?? ''];

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ msg, visible: true });
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    fetchFeed();
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const fetchFeed = async () => {
    setFeedLoading(true);
    const { data } = await supabase
      .from('social_updates_with_profile')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (data) setUpdates(data as SocialUpdate[]);
    setFeedLoading(false);
  };

  const handlePost = async () => {
    const content = postText.trim();
    if (!content || !user) return;
    setPosting(true);

    const { data, error } = await supabase
      .from('social_updates')
      .insert({ user_id: user.id, content })
      .select()
      .single();

    if (!error && data) {
      const enriched: SocialUpdate = {
        ...data,
        username: profile?.username ?? null,
        role: profile?.role ?? null,
        xp: profile?.xp ?? 0,
        rank: getRankInfo(profile?.xp ?? 0, profile?.role ?? null).tier.name,
        bio: profile?.bio ?? '',
      };
      setUpdates([enriched, ...updates]);
      setPostText('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }
    setPosting(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('social_updates').delete().eq('id', id);
    setUpdates(updates.filter(u => u.id !== id));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handlePost();
    }
  };

  const autoResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPostText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  // Full rank ladder for current user's role
  const myInfo = getRankInfo(profile?.xp ?? 0, profile?.role ?? null);

  return (
    <ToastContext.Provider value={{ showToast }}>
      <div className="min-h-screen bg-stone-950 text-white">
        {/* Top nav */}
        <nav className="sticky top-0 z-30 border-b border-stone-800/80 bg-stone-950/90 backdrop-blur-sm">
          <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-400" />
              <span className="font-bold text-white tracking-tight">Inkbound</span>
            </div>
            <div className="flex items-center gap-2">
              {dashMeta && (
                <Link
                  to={dashMeta.dashPath}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-colors border border-stone-700"
                >
                  <dashMeta.icon className={`w-3.5 h-3.5 ${dashMeta.color}`} />
                  My Dashboard
                  <ChevronRight className="w-3 h-3 text-stone-600" />
                </Link>
              )}
              <button
                onClick={signOut}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-500 hover:text-white transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          </div>
        </nav>

        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">

            {/* ── Left column ── */}
            <div className="flex flex-col gap-6">
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Welcome back{profile?.username ? `, ${profile.username}` : ''}
                </h1>
                <p className="text-stone-500 text-sm mt-1">What's happening in your creative world today?</p>
              </div>

              {/* Post composer */}
              <div className="bg-stone-900/60 border border-stone-800 rounded-2xl p-4">
                <div className="flex gap-3">
                  <Avatar name={profile?.username ?? 'A'} role={profile?.role ?? null} />
                  <div className="flex-1 min-w-0">
                    <textarea
                      ref={textareaRef}
                      value={postText}
                      onChange={autoResize}
                      onKeyDown={handleKeyDown}
                      placeholder="Share something with the community..."
                      rows={2}
                      maxLength={500}
                      className="w-full bg-transparent text-sm text-white placeholder-stone-600 resize-none focus:outline-none leading-relaxed"
                      style={{ minHeight: '48px' }}
                    />
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-stone-800">
                      <span className={`text-xs ${postText.length > 450 ? 'text-amber-400' : 'text-stone-700'}`}>
                        {postText.length}/500
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-stone-700 hidden sm:inline">Cmd+Enter to post</span>
                        <button
                          onClick={handlePost}
                          disabled={!postText.trim() || posting}
                          className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          {posting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                          Post
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feed */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-stone-600" />
                  <h2 className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Community Updates</h2>
                </div>

                {feedLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-5 h-5 text-stone-600 animate-spin" />
                  </div>
                ) : updates.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Feather className="w-8 h-8 text-stone-700 mb-3" />
                    <p className="text-stone-500 text-sm font-medium">No updates yet</p>
                    <p className="text-stone-700 text-xs mt-1">Be the first to share something with the community.</p>
                  </div>
                ) : (
                  updates.map(update => (
                    <UpdateCard
                      key={update.id}
                      update={update}
                      isOwn={update.user_id === user?.id}
                      onDelete={handleDelete}
                      onProfile={setProfileModal}
                    />
                  ))
                )}
              </div>
            </div>

            {/* ── Right column ── */}
            <aside className="flex flex-col gap-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Star className="w-4 h-4 text-stone-600" />
                  <h2 className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Your Progress</h2>
                </div>
                <AchievementBar xp={profile?.xp ?? 0} role={profile?.role ?? null} />
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Home className="w-4 h-4 text-stone-600" />
                  <h2 className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Quick Access</h2>
                </div>
                <div className="flex flex-col gap-2">
                  {Object.values(ROLE_META).map(meta => (
                    <Link
                      key={meta.dashPath}
                      to={meta.dashPath}
                      className="flex items-center gap-3 p-3 bg-stone-900/60 hover:bg-stone-800/60 border border-stone-800 hover:border-stone-700 rounded-xl transition-colors group"
                    >
                      <div className="w-8 h-8 bg-stone-800 group-hover:bg-stone-700 rounded-lg flex items-center justify-center transition-colors">
                        <meta.icon className={`w-4 h-4 ${meta.color}`} />
                      </div>
                      <span className="text-sm font-medium text-stone-300 group-hover:text-white transition-colors">{meta.label} Dashboard</span>
                      <ChevronRight className="w-3.5 h-3.5 text-stone-700 group-hover:text-stone-500 ml-auto transition-colors" />
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Trophy className="w-4 h-4 text-stone-600" />
                  <h2 className="text-xs font-semibold text-stone-500 uppercase tracking-wider">{myInfo.tier.name} Ladder</h2>
                </div>
                <div className="bg-stone-900/60 border border-stone-800 rounded-xl overflow-hidden">
                  <div className="flex items-center gap-3 px-4 py-2.5 border-b border-stone-800/60 bg-stone-800/40">
                    <Sparkles className={`w-3.5 h-3.5 text-amber-400 flex-shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-semibold text-white">Your role: {myInfo.tier.name}</span>
                      <span className="text-xs text-stone-600 ml-2">Level {myInfo.level}</span>
                    </div>
                  </div>
                  <div className="px-4 py-3">
                    <p className="text-xs text-stone-500 leading-relaxed">
                      Ranks adapt to your creative role. Earn XP by writing, illustrating, and reading to climb from {myInfo.tier.name} toward the top tier.
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* Public Profile Modal */}
        {profileModal && (
          <PublicProfileModal update={profileModal} onClose={() => setProfileModal(null)} />
        )}

        {/* Toast */}
        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center gap-2 bg-stone-800 border border-stone-700 text-stone-100 text-sm font-medium px-4 py-2.5 rounded-xl shadow-2xl">
              <Sparkles className="w-4 h-4 text-amber-400" />
              {toast.msg}
            </div>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
