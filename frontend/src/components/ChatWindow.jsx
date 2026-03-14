
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useChat } from "../context/ChatContext";
import { useAuth } from "../context/AuthContext";
import EmojiPicker from "./EmojiPicker";
import { formatLastSeen } from "../utils/date";

function formatMsgTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateDivider(dateStr) {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";

  return d.toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function groupMessages(messages) {
  const groups = [];
  let lastDate = null;

  messages.forEach((msg) => {
    const msgDate = new Date(msg.createdAt).toDateString();

    if (msgDate !== lastDate) {
      groups.push({
        type: "divider",
        date: msg.createdAt,
        key: "divider-" + msg.createdAt,
      });
      lastDate = msgDate;
    }

    groups.push({
      type: "message",
      ...msg,
      key: msg._id,
    });
  });

  return groups;
}

function MessageSkeleton() {
  return (
    <div className="space-y-5 p-6">
      {[...Array(7)].map((_, i) => (
        <div
          key={i}
          className={`flex items-end gap-2.5 ${
            i % 3 === 2 ? "flex-row-reverse" : ""
          }`}
        >
          <div className="w-7 h-7 rounded-xl shimmer-bg flex-shrink-0" />

          <div
            className={`rounded-2xl shimmer-bg ${
              i % 3 === 2 ? "rounded-br-sm" : "rounded-bl-sm"
            }`}
            style={{
              width: `${110 + (i * 41) % 130}px`,
              height: "38px",
            }}
          />
        </div>
      ))}
    </div>
  );
}

export default function ChatWindow({ onBack }) {
  const {
    activeChat,
    messages,
    loadingMessages,
    sendMessage,
    emitTyping,
    emitStopTyping,
    onlineUsers,
    typingUsers,
  } = useChat();

  const { user } = useAuth();

  const [input, setInput] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [newMsgCount, setNewMsgCount] = useState(0);

  const typingTimeoutRef = useRef(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const prevMsgCount = useRef(0);

  const chatMessages =
    (activeChat && messages[activeChat._id]) || [];

  const isLoadingMsgs =
    activeChat && loadingMessages[activeChat._id];

  const other = activeChat?.participants?.find(
    (p) => p._id !== user?._id
  );

  const isOnline = other && onlineUsers.has(other._id);
  const isOtherTyping =
    activeChat && typingUsers[activeChat._id];

  const avatarColor = `hsl(${
    ((other?.name?.charCodeAt(0) || 0) * 7) % 360
  }, 60%, 45%)`;

  const grouped = useMemo(
    () => groupMessages(chatMessages),
    [chatMessages]
  );

  useEffect(() => {
    const newCount = chatMessages.length;
    const diff = newCount - prevMsgCount.current;

    if (diff > 0 && !isAtBottom && prevMsgCount.current > 0) {
      setNewMsgCount((c) => c + diff);
    } else if (diff > 0 && isAtBottom) {
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 30);
    }

    prevMsgCount.current = newCount;
  }, [chatMessages.length, isAtBottom]);

  useEffect(() => {
    if (isOtherTyping && isAtBottom) {
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    }
  }, [isOtherTyping, isAtBottom]);

  useEffect(() => {
    if (activeChat) {
      setIsAtBottom(true);
      setNewMsgCount(0);
      prevMsgCount.current = 0;

      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "auto" });
      }, 60);
    }

    setInput("");
    setShowEmoji(false);
  }, [activeChat?._id]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [activeChat?._id]);

  useEffect(() => {
    return () => clearTimeout(typingTimeoutRef.current);
  }, []);

  const handleScroll = () => {
    const el = containerRef.current;

    if (!el) return;

    const atBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight < 80;

    if (atBottom) {
      setIsAtBottom(true);
      setNewMsgCount(0);
    } else {
      setIsAtBottom(false);
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);

    if (!activeChat) return;

    emitTyping(activeChat._id);

    clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      emitStopTyping(activeChat._id);
    }, 1500);
  };

  const handleSend = useCallback(() => {
    const trimmed = input.trim();

    if (!trimmed || !activeChat) return;

    sendMessage(activeChat._id, trimmed);

    setInput("");
    setShowEmoji(false);

    emitStopTyping(activeChat._id);
    clearTimeout(typingTimeoutRef.current);

    inputRef.current.style.height = "auto";
    inputRef.current.focus();

    setIsAtBottom(true);

    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 40);
  }, [input, activeChat, sendMessage, emitStopTyping]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }

    if (e.key === "Escape") {
      setShowEmoji(false);
    }
  };

  const handleEmojiSelect = (emoji) => {
    const el = inputRef.current;

    if (!el) {
      setInput((v) => v + emoji);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;

    const next =
      input.slice(0, start) + emoji + input.slice(end);

    setInput(next);


    el.focus();
    // Use requestAnimationFrame to let React state update before cursor jump
    requestAnimationFrame(() => {
      el.setSelectionRange(
        start + emoji.length,
        start + emoji.length
      );
    });
  };

  const jumpToBottom = () => {
    setIsAtBottom(true);
    setNewMsgCount(0);

    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  };

  if (!activeChat) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <h3 className="text-white text-lg">
          No conversation selected
        </h3>
        <p className="text-muted text-sm">
          Pick one from the sidebar
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative">
      {/* HEADER */}
      <div className="flex items-center gap-4 px-5 py-3 border-b border-white/5">

        <button
          onClick={onBack}
          className="md:hidden w-8 h-8 rounded-xl bg-card border border-border"
        >
          ←
        </button>

        <div className="flex-1">
          <h2 className="text-white font-semibold">
            {other?.name}
          </h2>

          <p className="text-xs text-muted">
            {isOtherTyping
              ? "typing..."
              : isOnline
              ? "● Active now"
              : other?.lastSeen
              ? `Last seen ${formatLastSeen(other.lastSeen)}`
              : "Offline"}
          </p>
        </div>
      </div>

      {/* MESSAGE LIST */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto"
      >
        {isLoadingMsgs ? (
          <MessageSkeleton />
        ) : (
          <div className="px-5 py-4">

            {grouped.map((item) => {

              if (item.type === "divider") {
                return (
                  <div key={item.key} className="text-center my-4 text-xs text-muted">
                    {formatDateDivider(item.date)}
                  </div>
                );
              }

              const isMine =
                item.sender?._id === user?._id ||
                item.sender === user?._id;

              return (
                <div
                  key={item.key}
                  className={`flex ${
                    isMine ? "justify-end" : "justify-start"
                  } mb-1`}
                >
                  <div
                    className={
                      isMine
                        ? "message-bubble-sent"
                        : "message-bubble-received"
                    }
                  >
                    {item.content}

                    <div className="text-xs opacity-60 mt-1">
                      {formatMsgTime(item.createdAt)}
                    </div>
                  </div>
                </div>
              );
            })}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {!isAtBottom && (
        <button
          onClick={jumpToBottom}
          className="absolute bottom-24 right-4 bg-orange-500 text-white px-4 py-2 rounded-full"
        >
          {newMsgCount > 0
            ? `${newMsgCount} new`
            : "Jump to latest"}
        </button>
      )}

      {/* INPUT */}
      <div className="px-4 py-3 border-t border-white/5">

        <div className="flex items-center gap-2 relative">

          <button
            type="button"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={() => setShowEmoji(!showEmoji)}
            className="text-lg"
          >
            😊
          </button>

          {showEmoji && (
            <EmojiPicker
              onSelect={handleEmojiSelect}
              onClose={() => setShowEmoji(false)}
            />
          )}

          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${other?.name}`}
            className="flex-1 bg-transparent text-white resize-none outline-none"
          />

          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="bg-orange-500 text-white px-3 py-1 rounded"
          >
            Send
          </button>

        </div>

      </div>
    </div>
  );
}

