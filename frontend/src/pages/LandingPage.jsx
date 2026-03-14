import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useRef } from 'react';

const features = [
  {
    icon: '⚡',
    title: 'Real-time messaging',
    desc: 'Instant message delivery powered by Socket.io with zero latency.',
  },
  {
    icon: '🟢',
    title: 'Live presence',
    desc: 'See who\'s online right now. Never wonder if someone is available.',
  },
  {
    icon: '🔍',
    title: 'Find anyone',
    desc: 'Search users by username and start a conversation in seconds.',
  },
  {
    icon: '🌐',
    title: 'Persistent history',
    desc: 'Every message stored securely. Pick up any conversation anytime.',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canvasRef = useRef(null);

  // Animated particle canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 2 + 0.5,
      color: ['#ff6b2b', '#00e5ff', '#a855f7', '#ffffff'][Math.floor(Math.random() * 4)],
      opacity: Math.random() * 0.4 + 0.1,
    }));

    let animId;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(p.opacity * 255).toString(16).padStart(2, '0');
        ctx.fill();
      });
      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255,107,43,${0.06 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(animate);
    };
    animate();

    const onResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const handleStart = () => navigate('/login');

  return (
    <div className="min-h-screen bg-void overflow-hidden relative">
      {/* Canvas background */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Gradient orbs */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] orb-orange rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] orb-cyan rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-0 w-[400px] h-[400px] orb-purple rounded-full blur-3xl pointer-events-none" />

      {/* Dot grid */}
      <div className="absolute inset-0 dot-bg opacity-40 pointer-events-none" />

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
            style={{ background: 'linear-gradient(135deg, #ff6b2b, #ff8c55)', boxShadow: '0 0 20px rgba(255,107,43,0.4)' }}
          >
            ⚡
          </div>
          <span className="font-display font-700 text-xl tracking-tight text-white">Nexus</span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          {['Features', 'How it Works', 'Pricing'].map((item) => (
            <a key={item} href="#" className="text-soft text-sm font-body hover:text-white transition-colors duration-200">
              {item}
            </a>
          ))}
        </div>
        <button
          onClick={handleStart}
          className="btn-ghost text-sm"
        >
          {user ? 'Open App' : 'Log in'}
        </button>
      </nav>

      {/* Hero */}
      <main className="relative z-10 max-w-7xl mx-auto px-8 pt-20 pb-32">
        <div className="flex flex-col items-center text-center gap-8">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-mono tracking-widest uppercase animate-fade-in"
            style={{ borderColor: 'rgba(255,107,43,0.3)', background: 'rgba(255,107,43,0.06)', color: '#ff8c55' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-glow animate-pulse" />
            Real-time communication, reimagined
          </div>

          {/* Heading */}
          <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <h1 className="font-display font-800 text-6xl md:text-8xl leading-none tracking-tight">
              <span className="text-white">Your new way</span>
              <br />
              <span className="text-white">to </span>
              <span
                style={{
                  background: 'linear-gradient(135deg, #ff6b2b 0%, #ff8c55 40%, #00e5ff 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                connect.
              </span>
            </h1>
          </div>

          {/* Subheading */}
          <p
            className="max-w-2xl text-soft text-lg md:text-xl leading-relaxed animate-slide-up"
            style={{ animationDelay: '0.2s' }}
          >
            Stay connected with people who share your interests — anywhere in the world.
            Real-time chats, live presence indicators, and a beautiful interface that feels like home.
          </p>

          {/* CTA Buttons */}
          <div className="flex items-center gap-4 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={handleStart}
              className="btn-primary text-base px-8 py-4 rounded-2xl font-600 tracking-wide animate-glow-pulse"
            >
              <span>Start Chatting</span>
              <span className="text-lg">→</span>
            </button>
            <a
              href="#features"
              className="btn-ghost text-base px-8 py-4 rounded-2xl"
            >
              See how it works
            </a>
          </div>

          {/* Stats */}
          <div
            className="flex items-center gap-12 pt-4 animate-slide-up"
            style={{ animationDelay: '0.4s' }}
          >
            {[
              { val: '< 50ms', label: 'Message latency' },
              { val: '∞', label: 'Message history' },
              { val: '100%', label: 'Open source' },
            ].map(({ val, label }) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <span className="font-display font-700 text-2xl text-white">{val}</span>
                <span className="font-mono text-xs text-muted uppercase tracking-widest">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Floating chat preview */}
        <div
          className="mt-24 relative max-w-3xl mx-auto animate-slide-up"
          style={{ animationDelay: '0.5s' }}
        >
          {/* Glow backdrop */}
          <div
            className="absolute -inset-4 rounded-3xl blur-xl opacity-30"
            style={{ background: 'linear-gradient(135deg, rgba(255,107,43,0.3), rgba(0,229,255,0.2))' }}
          />
          <div
            className="relative rounded-3xl overflow-hidden border"
            style={{ borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(15,15,26,0.9)', backdropFilter: 'blur(20px)' }}
          >
            {/* Fake chat window */}
            <div className="flex items-center gap-3 px-6 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
              </div>
              <div className="flex-1 flex items-center justify-center">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-500 to-pink-500" />
                  <span className="text-soft text-sm font-body">Alex Chen</span>
                  <span className="w-2 h-2 rounded-full bg-green-500" style={{ boxShadow: '0 0 6px rgba(34,197,94,0.8)' }} />
                </div>
              </div>
            </div>
            <div className="p-6 space-y-4 min-h-48">
              {[
                { side: 'left', text: 'Hey! Are you free this weekend? 👋', time: '2:41 PM', avatar: 'A' },
                { side: 'right', text: 'Yeah! Was thinking about hiking the north trail', time: '2:42 PM', avatar: 'M' },
                { side: 'left', text: 'Perfect! I heard the views are insane right now 🏔️', time: '2:43 PM', avatar: 'A' },
                { side: 'right', text: "Let's do it. I'll bring the camera 📸", time: '2:43 PM', avatar: 'M' },
              ].map((msg, i) => (
                <div
                  key={i}
                  className={`flex items-end gap-2.5 ${msg.side === 'right' ? 'flex-row-reverse' : ''}`}
                  style={{ animation: `slideUp 0.4s ease ${i * 0.1 + 0.6}s both` }}
                >
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-display font-700 flex-shrink-0"
                    style={{
                      background: msg.side === 'right'
                        ? 'linear-gradient(135deg, #ff6b2b, #ff8c55)'
                        : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    }}
                  >
                    {msg.avatar}
                  </div>
                  <div className={msg.side === 'right' ? 'message-bubble-sent' : 'message-bubble-received'}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Features */}
        <section id="features" className="mt-32 grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="glass rounded-2xl p-6 flex flex-col gap-3 hover:border-glow/30 transition-all duration-300 group animate-slide-up"
              style={{ animationDelay: `${0.6 + i * 0.1}s` }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                style={{ background: 'rgba(255,107,43,0.1)', border: '1px solid rgba(255,107,43,0.2)' }}
              >
                {f.icon}
              </div>
              <h3 className="font-display font-600 text-sm text-white">{f.title}</h3>
              <p className="font-body text-xs text-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </section>

        {/* Bottom CTA */}
        <div className="mt-32 flex flex-col items-center gap-6 text-center animate-slide-up" style={{ animationDelay: '1s' }}>
          <h2 className="font-display font-700 text-4xl text-white">
            Ready to connect?
          </h2>
          <p className="text-soft text-lg">Join thousands already chatting on Nexus.</p>
          <button
            onClick={handleStart}
            className="btn-primary text-base px-10 py-4 rounded-2xl"
          >
            Get started — it's free
          </button>
        </div>
      </main>
    </div>
  );
}
