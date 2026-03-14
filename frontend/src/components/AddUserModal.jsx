import { useState, useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { useDebounce } from '../hooks/useDebounce';
import api from '../api';
import toast from 'react-hot-toast';
import { formatLastSeen } from '../utils/date';

export default function AddUserModal({ onClose, onStartChat }) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [starting, setStarting] = useState(false);
  const inputRef = useRef(null);
  const { startChat, openChat, onlineUsers } = useChat();

  const debouncedQuery = useDebounce(query, 450);

  // Auto-search as user types (debounced)
  useEffect(() => {
    if (!debouncedQuery.trim() || debouncedQuery.length < 2) {
      setResult(null);
      setNotFound(false);
      return;
    }
    const doSearch = async () => {
      setLoading(true);
      setResult(null);
      setNotFound(false);
      try {
        const { data } = await api.get(`/users/search?username=${debouncedQuery.trim().toLowerCase()}`);
        setResult(data);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    doSearch();
  }, [debouncedQuery]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleStartMessaging = async () => {
    setStarting(true);
    try {
      const chat = await startChat(result._id);
      await openChat(chat);
      toast.success(`Chat with @${result.username} started!`);
      onStartChat?.(chat);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start chat');
    } finally {
      setStarting(false);
    }
  };

  const isOnline = result && onlineUsers.has(result._id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(8,8,16,0.88)', backdropFilter: 'blur(14px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-sm animate-scale-in"
        style={{
          background: 'rgba(12,12,24,0.99)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '24px',
          padding: '28px',
        }}
      >
        {/* Top glow line */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-px rounded-full"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(255,107,43,0.6), transparent)' }} />

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-display font-700 text-lg text-white">Find someone</h2>
            <p className="text-muted text-xs font-body mt-0.5">Search by @username to connect</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-card border border-border flex items-center justify-center text-muted hover:text-white hover:border-white/20 transition-all"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Search input */}
        <div className="relative mb-5">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted font-mono text-sm select-none">@</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="username"
            value={query}
            onChange={(e) => setQuery(e.target.value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase())}
            className="input-field pl-8 pr-10"
            maxLength={30}
            autoComplete="off"
          />
          {/* Loading spinner inside input */}
          {loading && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
              <span className="w-4 h-4 border-2 border-glow/30 border-t-glow rounded-full animate-spin block" />
            </div>
          )}
          {/* Clear button */}
          {query && !loading && (
            <button
              onClick={() => { setQuery(''); setResult(null); setNotFound(false); inputRef.current?.focus(); }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          )}
        </div>

        {/* Result card */}
        {result && (
          <div className="animate-scale-in rounded-2xl p-4 mb-2"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center gap-3.5 mb-4">
              <div className="relative flex-shrink-0">
                {result.avatar ? (
                  <img src={result.avatar} alt={result.username} className="w-14 h-14 rounded-2xl object-cover"
                    style={{ boxShadow: '0 0 0 2px rgba(255,107,43,0.35)' }} />
                ) : (
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-display font-700 text-2xl text-white"
                    style={{ background: `hsl(${result.name.charCodeAt(0) * 7 % 360}, 60%, 45%)` }}>
                    {result.name[0].toUpperCase()}
                  </div>
                )}
                {isOnline && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-void"
                    style={{ boxShadow: '0 0 8px rgba(34,197,94,0.7)' }} />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-display font-600 text-white text-base truncate">{result.name}</p>
                <p className="text-muted text-sm font-mono">@{result.username}</p>
                <p className="text-xs font-mono mt-0.5" style={{ color: isOnline ? '#22c55e' : '#6b6b8a' }}>
                  {isOnline ? '● Online now' : (result.lastSeen ? `○ Last seen ${formatLastSeen(result.lastSeen)}` : '○ Offline')}
                </p>
              </div>
            </div>
            <button
              onClick={handleStartMessaging}
              disabled={starting}
              className="btn-primary w-full py-2.5 rounded-xl text-sm"
            >
              {starting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Starting…
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <span>💬</span> Start messaging
                </span>
              )}
            </button>
          </div>
        )}

        {/* Not found */}
        {notFound && query.length >= 2 && (
          <div className="text-center py-8 animate-fade-in">
            <div className="text-3xl mb-2 opacity-60">🔍</div>
            <p className="text-soft text-sm font-body">No user found for <span className="font-mono text-white">@{query}</span></p>
            <p className="text-muted/60 text-xs mt-1 font-body">Check the spelling and try again</p>
          </div>
        )}

        {/* Idle hint */}
        {!result && !notFound && !loading && (
          <p className="text-center text-muted text-xs font-mono py-2">
            Type at least 2 characters to search
          </p>
        )}
      </div>
    </div>
  );
}
