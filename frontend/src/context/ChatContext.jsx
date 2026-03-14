import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { getSocket } from '../socket';
import api from '../api';
import { useAuth } from './AuthContext';
import { useSettings } from './SettingsContext';

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState({});       // chatId → Message[]
  const [loadingMessages, setLoadingMessages] = useState({});  // chatId → bool
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [typingUsers, setTypingUsers] = useState({});
  const [loadingChats, setLoadingChats] = useState(false);
  const [unreadCounts, setUnreadCounts] = useState({});  // chatId → number


  const fetchedChats = useRef(new Set());
  const activeChatRef = useRef(null);
  const fetchChatsRef = useRef(null);
  const chatsRef = useRef([]);

  const { notifications } = useSettings();
  const notificationsRef = useRef(notifications);

  useEffect(() => {
    notificationsRef.current = notifications;
  }, [notifications]);

  useEffect(() => {
    activeChatRef.current = activeChat;
  }, [activeChat]);

  useEffect(() => {
    chatsRef.current = chats;
  }, [chats]);

  const fetchChats = useCallback(async (silent = false) => {
    if (!user) return;
    if (!silent) setLoadingChats(true);
    try {
      const { data } = await api.get('/chats');
      setChats(data);
    } catch (e) {
      console.error('fetchChats error:', e);
    } finally {
      if (!silent) setLoadingChats(false);
    }
  }, [user]);

  useEffect(() => {
    fetchChatsRef.current = fetchChats;
  }, [fetchChats]);

  const fetchMessages = useCallback(async (chatId) => {
    if (fetchedChats.current.has(chatId)) return;

    setLoadingMessages((prev) => ({ ...prev, [chatId]: true }));
    try {
      const { data } = await api.get(`/chats/${chatId}/messages`);
      fetchedChats.current.add(chatId);

      setMessages((prev) => {
        const existing = prev[chatId] || [];
        const existingIds = new Set(existing.map((m) => m._id));
        const merged = [
          ...data,
          ...existing.filter((m) => !existingIds.has(m._id) || !data.find((d) => d._id === m._id)),
        ];
        const seen = new Set();
        const deduped = merged.filter((m) => {
          if (seen.has(m._id)) return false;
          seen.add(m._id);
          return true;
        });
        deduped.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        return { ...prev, [chatId]: deduped };
      });
    } catch (e) {
      console.error('fetchMessages error:', e);
    } finally {
      setLoadingMessages((prev) => ({ ...prev, [chatId]: false }));
    }
  }, []);

  const startChat = useCallback(async (participantId) => {
    const { data } = await api.post('/chats', { participantId });
    setChats((prev) => {
      const exists = prev.find((c) => c._id === data._id);
      if (exists) return prev;
      return [data, ...prev];
    });
    return data;
  }, []);

  // ── Open chat (join room + load history) ─────────────────────────────────────
  const openChat = useCallback(async (chat) => {
    setActiveChat(chat);
    // Clear unread for this chat
    setUnreadCounts((prev) => ({ ...prev, [chat._id]: 0 }));

    const socket = getSocket();
    if (socket && socket.connected) {
      socket.emit('join_chat', chat._id);
    }
    await fetchMessages(chat._id);
  }, [fetchMessages]);

  // ── Socket listeners ─────────────────────────────────────────────────────────
  const attachSocketListeners = useCallback((socket) => {
    const handleOnlineUsers = (list) => setOnlineUsers(new Set(list));

    const handleUserStatus = ({ userId, isOnline, lastSeen }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        if (isOnline) next.add(userId);
        else next.delete(userId);
        return next;
      });
      // Update participant's lastSeen + isOnline in all chats
      setChats((prev) =>
        prev.map((c) => ({
          ...c,
          participants: c.participants?.map((p) =>
            p._id === userId ? { ...p, isOnline, lastSeen: lastSeen || p.lastSeen } : p
          ),
        }))
      );
      // Also update activeChat's participant so ChatWindow re-renders
      setActiveChat((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          participants: prev.participants?.map((p) =>
            p._id === userId ? { ...p, isOnline, lastSeen: lastSeen || p.lastSeen } : p
          ),
        };
      });
    };

    const handleReceiveMessage = (message) => {
      const chatId = message.chatId;
      setMessages((prev) => {
        const existing = prev[chatId] || [];
        // Deduplicate
        if (existing.find((m) => m._id === message._id)) return prev;
        return { ...prev, [chatId]: [...existing, message] };
      });
      
      const chatExists = chatsRef.current.some((c) => c._id === chatId);
      if (!chatExists) {
        if (fetchChatsRef.current) fetchChatsRef.current(true);
      } else {
        setChats((prev) =>
          prev
            .map((c) =>
              c._id === chatId
                ? { ...c, lastMessageText: message.content, lastMessageTime: message.createdAt }
                : c
            )
            .sort(
              (a, b) =>
                new Date(b.lastMessageTime || b.updatedAt) -
                new Date(a.lastMessageTime || a.updatedAt)
            )
        );
      }
      // Increment unread if not currently viewing this chat
      if (activeChatRef.current?._id !== chatId) {
        setUnreadCounts((prev) => ({ ...prev, [chatId]: (prev[chatId] || 0) + 1 }));
        if (notificationsRef.current) {
          const senderName = message.sender?.name || message.sender?.username || 'someone';
          toast.success(`New message from ${senderName}`, { icon: '💬' });
        }
      }
    };

    const handleChatUpdated = ({ chatId, lastMessageText, lastMessageTime, senderName }) => {
      const chatExists = chatsRef.current.some((c) => c._id === chatId);
      if (!chatExists) {
        if (fetchChatsRef.current) fetchChatsRef.current(true);
      } else {
        setChats((prev) =>
          prev
            .map((c) =>
              c._id === chatId ? { ...c, lastMessageText, lastMessageTime } : c
            )
            .sort(
              (a, b) =>
                new Date(b.lastMessageTime || b.updatedAt) -
                new Date(a.lastMessageTime || a.updatedAt)
            )
        );
      }
      // Increment unread if not currently viewing this chat
      if (activeChatRef.current?._id !== chatId) {
        setUnreadCounts((prev) => ({ ...prev, [chatId]: (prev[chatId] || 0) + 1 }));
        if (senderName && notificationsRef.current) {
          toast.success(`New message from ${senderName}`, { icon: '💬' });
        }
      }
    };

    const handleTyping = ({ userId, chatId }) =>
      setTypingUsers((prev) => ({ ...prev, [chatId]: userId }));

    const handleStopTyping = ({ chatId }) =>
      setTypingUsers((prev) => {
        const next = { ...prev };
        delete next[chatId];
        return next;
      });

    const handleReconnect = () => {
      // Re-join active chat room after reconnect
      if (activeChatRef.current) {
        socket.emit('join_chat', activeChatRef.current._id);
      }
    };

    socket.on('online_users', handleOnlineUsers);
    socket.on('user_status', handleUserStatus);
    socket.on('receive_message', handleReceiveMessage);
    socket.on('chat_updated', handleChatUpdated);
    socket.on('typing', handleTyping);
    socket.on('stop_typing', handleStopTyping);
    socket.on('connect', handleReconnect);

    return () => {
      socket.off('online_users', handleOnlineUsers);
      socket.off('user_status', handleUserStatus);
      socket.off('receive_message', handleReceiveMessage);
      socket.off('chat_updated', handleChatUpdated);
      socket.off('typing', handleTyping);
      socket.off('stop_typing', handleStopTyping);
      socket.off('connect', handleReconnect);
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    // Poll for socket until it's ready (it's initialized async in AuthContext)
    const tryAttach = () => {
      const socket = getSocket();
      if (socket) return attachSocketListeners(socket);
      return null;
    };
    let cleanup = tryAttach();
    if (!cleanup) {
      const interval = setInterval(() => {
        const socket = getSocket();
        if (socket) {
          cleanup = attachSocketListeners(socket);
          clearInterval(interval);
        }
      }, 200);
      return () => clearInterval(interval);
    }
    return cleanup;
  }, [user, attachSocketListeners]);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  // ── Actions ──────────────────────────────────────────────────────────────────
  const sendMessage = useCallback((chatId, content) => {
    const socket = getSocket();
    if (socket && socket.connected) {
      socket.emit('send_message', { chatId, content });
    } else {
      // REST fallback when socket is disconnected
      api.post(`/chats/${chatId}/messages`, { content }).then(({ data }) => {
        setMessages((prev) => ({
          ...prev,
          [chatId]: [...(prev[chatId] || []), data],
        }));
      });
    }
  }, []);

  const emitTyping = useCallback((chatId) => {
    const socket = getSocket();
    if (socket && socket.connected) socket.emit('typing', { chatId });
  }, []);

  const emitStopTyping = useCallback((chatId) => {
    const socket = getSocket();
    if (socket && socket.connected) socket.emit('stop_typing', { chatId });
  }, []);

  return (
    <ChatContext.Provider
      value={{
        chats,
        activeChat,
        messages,
        loadingMessages,
        onlineUsers,
        typingUsers,
        loadingChats,
        unreadCounts,
        fetchChats,
        openChat,
        startChat,
        sendMessage,
        emitTyping,
        emitStopTyping,
        setActiveChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
};
