import { useEffect, useRef } from 'react';
import { getSocket } from '../socket';


export function useSocket(eventOrMap, handler) {
  // Normalise to a stable { event: handler } map reference
  const handlersRef = useRef({});

  useEffect(() => {
    if (typeof eventOrMap === 'string') {
      handlersRef.current = { [eventOrMap]: handler };
    } else if (eventOrMap && typeof eventOrMap === 'object') {
      handlersRef.current = eventOrMap;
    }
  }, [eventOrMap, handler]);

  useEffect(() => {
    let cleanup = null;

    const attach = () => {
      const socket = getSocket();
      if (!socket) return false;

      const entries = Object.entries(handlersRef.current);
      entries.forEach(([event, fn]) => {
        if (typeof fn === 'function') socket.on(event, fn);
      });

      cleanup = () => {
        entries.forEach(([event, fn]) => {
          if (typeof fn === 'function') socket.off(event, fn);
        });
      };
      return true;
    };

    if (!attach()) {
      const interval = setInterval(() => {
        if (attach()) clearInterval(interval);
      }, 200);
      return () => {
        clearInterval(interval);
        cleanup?.();
      };
    }

    return () => cleanup?.();
  }, []); 
}

export default useSocket;
