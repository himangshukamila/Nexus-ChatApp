import { useEffect, useState } from 'react';

export default function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 400);
          return 100;
        }
        const increment = prev < 60 ? 3 : prev < 85 ? 1.5 : 0.8;
        return Math.min(prev + increment, 100);
      });
    }, 30);
    return () => clearInterval(timer);
  }, [onComplete]);

  useEffect(() => {
    if (progress > 30) setPhase(1);
    if (progress > 65) setPhase(2);
    if (progress > 90) setPhase(3);
  }, [progress]);

  const phases = ['Initializing...', 'Loading assets...', 'Almost ready...', 'Welcome'];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-void overflow-hidden"
      style={{ opacity: progress >= 100 ? 0 : 1, transition: 'opacity 0.4s ease' }}
    >
      {/* Background orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 orb-orange rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 orb-cyan rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 orb-purple rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />

      {/* Central loader */}
      <div className="relative flex flex-col items-center gap-8">
        {/* Spinning rings */}
        <div className="relative w-32 h-32">
          {/* Outer ring */}
          <div
            className="absolute inset-0 rounded-full border-2 border-transparent animate-spin"
            style={{
              borderTopColor: '#ff6b2b',
              borderRightColor: 'rgba(255,107,43,0.3)',
              animationDuration: '2s',
            }}
          />
          {/* Middle ring */}
          <div
            className="absolute inset-3 rounded-full border-2 border-transparent animate-spin"
            style={{
              borderTopColor: '#00e5ff',
              borderLeftColor: 'rgba(0,229,255,0.3)',
              animationDuration: '3s',
              animationDirection: 'reverse',
            }}
          />
          {/* Inner ring */}
          <div
            className="absolute inset-6 rounded-full border-2 border-transparent animate-spin"
            style={{
              borderTopColor: '#a855f7',
              animationDuration: '1.5s',
            }}
          />
          {/* Center dot */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="w-4 h-4 rounded-full"
              style={{
                background: 'radial-gradient(circle, #ff6b2b, #ff8c55)',
                boxShadow: '0 0 20px rgba(255,107,43,0.8)',
              }}
            />
          </div>
        </div>

        {/* Logo */}
        <div className="flex flex-col items-center gap-1">
          <span
            className="font-display font-800 text-4xl tracking-tight"
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.6) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Nexus
          </span>
          <span className="font-mono text-xs text-muted tracking-widest uppercase">
            {phases[phase]}
          </span>
        </div>

        {/* Progress bar */}
        <div className="w-56 relative">
          <div className="h-0.5 bg-border rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-100"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #ff6b2b, #00e5ff)',
                boxShadow: '0 0 10px rgba(255,107,43,0.6)',
              }}
            />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="font-mono text-xs text-muted">{Math.round(progress)}%</span>
            <span className="font-mono text-xs text-muted">nexus.app</span>
          </div>
        </div>
      </div>

      {/* Particles */}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 rounded-full opacity-30"
          style={{
            left: `${10 + i * 7}%`,
            top: `${20 + (i % 5) * 15}%`,
            background: i % 3 === 0 ? '#ff6b2b' : i % 3 === 1 ? '#00e5ff' : '#a855f7',
            animation: `float ${3 + (i % 3)}s ease-in-out infinite`,
            animationDelay: `${i * 0.3}s`,
          }}
        />
      ))}
    </div>
  );
}
