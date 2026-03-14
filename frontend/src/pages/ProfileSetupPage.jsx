import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';

export default function ProfileSetupPage() {
  const [username, setUsername] = useState('');
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);
  const { updateUser } = useAuth();
  const navigate = useNavigate();

  const handleFileSelect = (f) => {
    if (!f || !f.type.startsWith('image/')) return;
    setFile(f);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    handleFileSelect(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      toast.error('Username is required');
      return;
    }
    if (username.length < 3) {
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
      toast.success('Profile saved!');
      navigate('/app');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const initials = username ? username[0].toUpperCase() : '?';

  return (
    <div className="min-h-screen bg-void flex items-center justify-center relative overflow-hidden px-4">
      <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] orb-purple rounded-full blur-3xl pointer-events-none opacity-30" />
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] orb-orange rounded-full blur-3xl pointer-events-none opacity-20" />
      <div className="absolute inset-0 dot-bg opacity-30 pointer-events-none" />

      <div
        className="relative w-full max-w-md animate-scale-in"
        style={{ background: 'rgba(15,15,26,0.95)', backdropFilter: 'blur(40px)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '24px', padding: '48px 40px' }}
      >
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(168,85,247,0.6), transparent)' }}
        />

        {/* Steps */}
        <div className="flex items-center gap-2 mb-8">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-full bg-glow/20 border border-glow/40 flex items-center justify-center">
              <span className="text-glow text-xs">✓</span>
            </div>
            <span className="text-muted text-xs font-mono">Account</span>
          </div>
          <div className="flex-1 h-px bg-border" />
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono"
              style={{ background: 'linear-gradient(135deg, #a855f7, #7c3aed)', boxShadow: '0 0 12px rgba(168,85,247,0.4)' }}>
              2
            </div>
            <span className="text-white text-xs font-mono">Profile</span>
          </div>
          <div className="flex-1 h-px bg-border" />
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-full bg-border flex items-center justify-center text-xs font-mono text-muted">3</div>
            <span className="text-muted text-xs font-mono">Chat</span>
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="font-display font-700 text-2xl text-white">Set up your profile</h1>
          <p className="text-muted text-sm mt-1">Choose a username and photo</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar upload */}
          <div className="flex flex-col items-center gap-4">
            <div
              className={`relative w-24 h-24 rounded-2xl cursor-pointer group transition-all duration-200 ${dragging ? 'scale-105' : ''}`}
              onClick={() => fileInputRef.current.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              style={{
                background: preview ? 'transparent' : 'rgba(255,107,43,0.08)',
                border: `2px dashed ${dragging ? 'rgba(255,107,43,0.7)' : 'rgba(255,107,43,0.25)'}`,
                boxShadow: preview ? '0 0 30px rgba(255,107,43,0.2)' : 'none',
              }}
            >
              {preview ? (
                <img src={preview} alt="Avatar" className="w-full h-full object-cover rounded-2xl" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                  <span className="text-2xl">{username ? initials : '📷'}</span>
                  <span className="text-muted text-xs font-mono">Upload</span>
                </div>
              )}
              {/* Overlay on hover */}
              <div className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-white text-xs font-mono">Change</span>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files[0])}
            />
            <p className="text-muted text-xs font-body text-center">
              Drag & drop or click to upload<br />JPG, PNG up to 5MB
            </p>
          </div>

          {/* Username */}
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-muted uppercase tracking-widest">Username</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-mono text-sm">@</span>
              <input
                type="text"
                placeholder="yourhandle"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase())}
                className="input-field pl-8"
                minLength={3}
                maxLength={30}
                required
              />
            </div>
            <p className="text-muted text-xs font-body">Only letters, numbers, and underscores</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3.5 rounded-xl text-base disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #a855f7, #7c3aed)', boxShadow: '0 0 24px rgba(168,85,247,0.35)' }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </span>
            ) : (
              'Save & Enter Nexus →'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
