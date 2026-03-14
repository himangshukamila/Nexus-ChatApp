import { useState } from 'react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { isToday, isYesterday } from '../utils/date';

function formatTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isToday(d)) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (isYesterday(d)) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function Avatar({ user, size = 'md', online }) {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-11 h-11 text-sm', lg: 'w-14 h-14 text-lg' };
  const bg = `hsl(${((user?.name || '').charCodeAt(0) * 7) % 360}, 60%, 45%)`;
  return (
    <div className="relative flex-shrink-0">
      {user?.avatar
        ? <img src={user.avatar} alt={user?.name} className={`${sizes[size]} rounded-2xl object-cover`} />
        : <div className={`${sizes[size]} rounded-2xl flex items-center justify-center font-display font-700 text-white`} style={{ background: bg }}>
            {(user?.name || '?')[0].toUpperCase()}
          </div>
      }
      {online && (
        <span
          className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-void"
          style={{ boxShadow: '0 0 6px rgba(34,197,94,0.7)' }}
        />
      )}
    </div>
  );
}

export default function ChatSidebar({ onAddUser, onOpenSettings, onOpenProfile, onSelectChat }) {
  const { chats, activeChat, openChat, loadingChats, onlineUsers, typingUsers, unreadCounts } = useChat();
  const { user } = useAuth();
  const [search, setSearch] = useState('');

  const filtered = chats.filter((c) => {
    const other = c.participants?.find((p) => p._id !== user?._id);
    if (!other) return false;
    const q = search.toLowerCase();
    return (other.name || '').toLowerCase().includes(q) || (other.username || '').toLowerCase().includes(q);
  });

  const handleChatClick = async (chat) => {
    await openChat(chat);
    onSelectChat?.(chat);
  };

  const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col h-full" style={{ background: '#0a0a16' }}>

      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <div className="px-4 pt-5 pb-3 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center text-base font-display font-700"
              style={{ background: 'linear-gradient(135deg, #ff6b2b, #ff8055)', boxShadow: '0 0 16px rgba(255,107,43,0.4)' }}
            >
              ⚡
            </div>
            <div className="flex items-center gap-2">
              <span className="font-display font-700 text-lg text-white tracking-tight">Nexus</span>
              {totalUnread > 0 && (
                <span
                  className="min-w-[18px] h-[18px] px-1 rounded-full text-white font-mono font-700 text-[10px] flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #ff6b2b, #ff8055)', boxShadow: '0 0 8px rgba(255,107,43,0.5)' }}
                >
                  {totalUnread > 99 ? '99+' : totalUnread}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <button
              onClick={onAddUser}
              title="Add user"
              className="w-8 h-8 rounded-xl flex items-center justify-center text-muted hover:text-glow hover:bg-glow/10 border border-transparent hover:border-glow/20 transition-all duration-200"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <line x1="19" y1="8" x2="19" y2="14"/>
                <line x1="22" y1="11" x2="16" y2="11"/>
              </svg>
            </button>
            <button
              onClick={onOpenSettings}
              title="Settings"
              className="w-8 h-8 rounded-xl flex items-center justify-center text-muted hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10 transition-all duration-200"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="3"/>
                <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
              </svg>
            </button>
          </div>
        </div>

        {/* ── Profile card ────────────────────────────────────────────────── */}
        <button
          onClick={onOpenProfile}
          className="w-full flex items-center gap-3 p-2.5 rounded-2xl mb-3 group transition-all duration-200 hover:bg-white/4"
          style={{ border: '1px solid transparent' }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
        >
          <div className="relative flex-shrink-0">
            {user?.avatar
              ? <img src={user.avatar} alt="" className="w-10 h-10 rounded-xl object-cover" style={{ boxShadow: '0 0 0 2px rgba(255,107,43,0.45)' }} />
              : <div className="w-10 h-10 rounded-xl flex items-center justify-center font-display font-700 text-white text-sm" style={{ background: 'linear-gradient(135deg, #ff6b2b, #ff8055)' }}>
                  {user?.name?.[0]?.toUpperCase()}
                </div>
            }
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-void" style={{ boxShadow: '0 0 6px rgba(34,197,94,0.7)' }} />
          </div>
          <div className="flex-1 text-left min-w-0">
            <p className="font-display font-600 text-sm text-white truncate leading-tight">{user?.name}</p>
            <p className="font-mono text-xs text-muted truncate leading-tight">@{user?.username}</p>
          </div>
          <svg className="text-muted/50 group-hover:text-muted transition-colors flex-shrink-0" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>
          </svg>
        </button>

        {/* ── Search ──────────────────────────────────────────────────────── */}
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            placeholder="Search conversations…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9 py-2 text-xs"
            style={{ background: 'rgba(255,255,255,0.03)' }}
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          )}
        </div>
      </div>

      {/* ── Section label ───────────────────────────────────────────────── */}
      <div className="px-4 mb-1 flex-shrink-0 flex items-center justify-between">
        <span className="font-mono text-xs text-muted uppercase tracking-widest">
          Messages {filtered.length > 0 && <span className="text-muted/50">({filtered.length})</span>}
        </span>
      </div>

      {/* ── Chat list ───────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-0.5">
        {loadingChats ? (
          /* Skeleton */
          [...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-2xl">
              <div className="w-11 h-11 rounded-2xl shimmer-bg flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 rounded shimmer-bg" style={{ width: `${50 + (i * 13) % 40}%` }} />
                <div className="h-2.5 rounded shimmer-bg" style={{ width: `${60 + (i * 11) % 35}%` }} />
              </div>
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center px-4">
            <div className="text-4xl animate-float">
              {search ? '🔍' : '💬'}
            </div>
            <p className="text-muted text-sm font-body">
              {search ? `No chats matching "${search}"` : 'No conversations yet'}
            </p>
            {!search && (
              <button
                onClick={onAddUser}
                className="mt-1 btn-primary text-xs px-4 py-2 rounded-xl"
              >
                Find someone to chat with
              </button>
            )}
          </div>
        ) : (
          filtered.map((chat) => {
            const other = chat.participants?.find((p) => p._id !== user?._id);
            if (!other) return null;
            const isActive = activeChat?._id === chat._id;
            const isOnline = onlineUsers.has(other._id);
            const isTyping = !!typingUsers[chat._id];
            const unread = !isActive ? (unreadCounts[chat._id] || 0) : 0;

            return (
              <button
                key={chat._id}
                onClick={() => handleChatClick(chat)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left group transition-all duration-150 ${
                  isActive
                    ? 'border border-glow/25'
                    : 'border border-transparent hover:border-white/5'
                }`}
                style={{
                  background: isActive
                    ? 'linear-gradient(135deg, rgba(255,107,43,0.1), rgba(255,107,43,0.05))'
                    : undefined,
                }}
                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = ''; }}
              >
                <Avatar user={other} size="md" online={isOnline} />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className={`font-display font-600 text-sm truncate ${isActive ? 'text-white' : 'text-soft group-hover:text-white transition-colors'}`}>
                      {other.name}
                    </span>
                    <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                      <span className="text-muted text-xs font-mono">
                        {formatTime(chat.lastMessageTime || chat.updatedAt)}
                      </span>
                      {unread > 0 && (
                        <span
                          className="min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-white font-mono font-700 text-[10px]"
                          style={{ background: 'linear-gradient(135deg, #ff6b2b, #ff8055)', boxShadow: '0 0 8px rgba(255,107,43,0.5)' }}
                        >
                          {unread > 99 ? '99+' : unread}
                        </span>
                      )}
                    </div>
                  </div>

                  {isTyping ? (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono" style={{ color: '#00e5ff' }}>typing</span>
                      <div className="flex gap-0.5">
                        {[0,1,2].map(i => <span key={i} className="typing-dot w-1 h-1 rounded-full inline-block" style={{ background: '#00e5ff' }} />)}
                      </div>
                    </div>
                  ) : (
                    <p className={`text-xs truncate font-body ${unread > 0 ? 'text-soft' : 'text-muted'}`}>
                      {chat.lastMessageText || <span className="italic text-muted/60">Start a conversation</span>}
                    </p>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
