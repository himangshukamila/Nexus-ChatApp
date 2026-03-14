import { useState, useEffect } from 'react';
import { getSocket } from '../socket';

export default function ConnectionBanner() {
  const [status, setStatus] = useState('connected'); // 'connected' | 'disconnected' | 'reconnecting'

  useEffect(() => {
    const tryAttach = () => {
      const socket = getSocket();
      if (!socket) return false;

      const onDisconnect = () => setStatus('disconnected');
      const onReconnecting = () => setStatus('reconnecting');
      const onConnect = () => setStatus('connected');

      socket.on('disconnect', onDisconnect);
      socket.on('reconnecting', onReconnecting);
      socket.on('connect', onConnect);

      // Set initial status
      setStatus(socket.connected ? 'connected' : 'disconnected');

      return () => {
        socket.off('disconnect', onDisconnect);
        socket.off('reconnecting', onReconnecting);
        socket.off('connect', onConnect);
      };
    };

    let cleanup = tryAttach();
    if (!cleanup) {
      const interval = setInterval(() => {
        cleanup = tryAttach();
        if (cleanup) clearInterval(interval);
      }, 300);
      return () => clearInterval(interval);
    }
    return cleanup;
  }, []);

  if (status === 'connected') return null;

  return (
    <div
      className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-sm font-mono animate-slide-up shadow-2xl"
      style={{
        background: status === 'reconnecting' ? 'rgba(234,179,8,0.15)' : 'rgba(239,68,68,0.15)',
        border: `1px solid ${status === 'reconnecting' ? 'rgba(234,179,8,0.4)' : 'rgba(239,68,68,0.4)'}`,
        color: status === 'reconnecting' ? '#fbbf24' : '#f87171',
        backdropFilter: 'blur(20px)',
      }}
    >
      {status === 'reconnecting' ? (
        <>
          <span className="w-3 h-3 border-2 border-yellow-400/40 border-t-yellow-400 rounded-full animate-spin" />
          Reconnecting…
        </>
      ) : (
        <>
          <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
          Connection lost
        </>
      )}
    </div>
  );
}
