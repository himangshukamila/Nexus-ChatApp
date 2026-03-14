import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const user = await login(email.trim(), name.trim());
      if (!user.profileComplete) {
        navigate('/profile-setup');
      } else {
        navigate('/app');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-void flex items-center justify-center relative overflow-hidden px-4">
      {/* Orbs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] orb-orange rounded-full blur-3xl pointer-events-none opacity-40" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] orb-cyan rounded-full blur-3xl pointer-events-none opacity-30" />
      <div className="absolute inset-0 dot-bg opacity-30 pointer-events-none" />

      {/* Back link */}
      <a
        href="/"
        className="absolute top-8 left-8 flex items-center gap-2 text-muted text-sm hover:text-white transition-colors duration-200 font-body"
      >
        <span>←</span> Back to home
      </a>

      {/* Card */}
      <div
        className="relative w-full max-w-md animate-scale-in"
        style={{ background: 'rgba(15,15,26,0.95)', backdropFilter: 'blur(40px)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '24px', padding: '48px 40px' }}
      >
        {/* Glow top */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(255,107,43,0.6), transparent)' }}
        />

        {/* Logo */}
        <div className="flex flex-col items-center mb-10 gap-3">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
            style={{ background: 'linear-gradient(135deg, #ff6b2b, #ff8c55)', boxShadow: '0 0 30px rgba(255,107,43,0.4)' }}
          >
            ⚡
          </div>
          <div className="text-center">
            <h1 className="font-display font-700 text-2xl text-white">Welcome to Nexus</h1>
            <p className="text-muted text-sm mt-1 font-body">Enter your details to get started</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-muted uppercase tracking-widest">Your Name</label>
            <input
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              required
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <label className="font-mono text-xs text-muted uppercase tracking-widest">Email Address</label>
            <input
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 rounded-xl text-base disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Continue
                  <span>→</span>
                </span>
              )}
            </button>
          </div>
        </form>

        <p className="text-center text-muted text-xs mt-6 font-body leading-relaxed">
          By continuing, you agree to our{' '}
          <a href="#" className="text-glow/70 hover:text-glow underline">Terms of Service</a>{' '}
          and{' '}
          <a href="#" className="text-glow/70 hover:text-glow underline">Privacy Policy</a>.
        </p>
      </div>
    </div>
  );
}
