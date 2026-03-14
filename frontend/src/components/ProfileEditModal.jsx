import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';

export default function ProfileEditModal({ onClose }) {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [preview, setPreview] = useState(user?.avatar || null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (f) => {
    if (!f || !f.type.startsWith('image/')) return;
    setFile(f);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || username.length < 3) {
      toast.error('Username must be at least 3 characters');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('username', username.toLowerCase().trim());
      if (file) formData.append('avatar', file);

      const { data } = await api.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser(data);
      toast.success('Profile updated!');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(8,8,16,0.85)', backdropFilter: 'blur(12px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="relative w-full max-w-sm animate-scale-in"
        style={{
          background: 'rgba(15,15,26,0.98)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '24px',
          padding: '32px',
        }}
      >
        {/* Glow accent */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,107,43,0.5), transparent)' }} />

        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display font-700 text-lg text-white">Edit profile</h2>
            <p className="text-muted text-xs font-body mt-0.5">Update your info</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-card border border-border flex items-center justify-center text-muted hover:text-white transition-all"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <div
              className={`relative w-20 h-20 rounded-2xl cursor-pointer group transition-all duration-200 flex-shrink-0 ${dragging ? 'scale-105' : ''}`}
              onClick={() => fileInputRef.current.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); handleFileSelect(e.dataTransfer.files[0]); }}
              style={{
                border: `2px dashed ${dragging ? 'rgba(255,107,43,0.7)' : 'rgba(255,107,43,0.25)'}`,
                background: preview ? 'transparent' : 'rgba(255,107,43,0.06)',
              }}
            >
              {preview ? (
                <img src={preview} alt="Avatar" className="w-full h-full object-cover rounded-2xl" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl">
                  {user?.name?.[0]?.toUpperCase() || '?'}
                </div>
              )}
              <div className="absolute inset-0 rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </div>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileSelect(e.target.files[0])} />
            <div>
              <p className="text-white text-sm font-display font-500 mb-1">Profile photo</p>
              <p className="text-muted text-xs font-body leading-relaxed">Click or drag to change.<br/>Max 5MB, JPG/PNG.</p>
            </div>
          </div>

          {/* Username */}
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-muted uppercase tracking-widest">Username</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-mono text-sm">@</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase())}
                className="input-field pl-8"
                minLength={3}
                maxLength={30}
                required
              />
            </div>
          </div>

          {/* Read-only info */}
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-muted uppercase tracking-widest">Name</label>
            <div className="input-field text-muted/70 cursor-not-allowed flex items-center gap-2">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              {user?.name} <span className="text-xs">(from login)</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-muted uppercase tracking-widest">Email</label>
            <div className="input-field text-muted/70 cursor-not-allowed flex items-center gap-2">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              {user?.email}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 rounded-xl text-sm disabled:opacity-60">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving…
              </span>
            ) : 'Save changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
