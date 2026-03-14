import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import AccountSettings from "./settings/AccountSettings";
import AppearanceSettings from "./settings/AppearanceSettings";
import NotificationSettings from "./settings/NotificationSettings";
import PrivacySettings from "./settings/PrivacySettings";

export default function SettingsModal({ onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("account");
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = () => {
    if (!confirmLogout) {
      setConfirmLogout(true);
      return;
    }
    logout();
    onClose();
    navigate("/");
    toast.success("Logged out successfully");
  };

  const sections = [
    { id: "account", label: "Account", icon: "👤", component: AccountSettings },
    { id: "notifications", label: "Notifications", icon: "🔔", component: NotificationSettings },
    { id: "appearance", label: "Appearance", icon: "🎨", component: AppearanceSettings },
    { id: "privacy", label: "Privacy", icon: "🔒", component: PrivacySettings },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 transition-all"
      style={{ background: "rgba(8,8,16,0.88)", backdropFilter: "blur(16px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-lg animate-scale-in flex overflow-hidden shadow-2xl"
        style={{
          background: "rgba(12,12,24,0.99)",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: "24px",
          maxHeight: "85vh",
          minHeight: "500px",
        }}
      >
        {/* Sidebar */}
        <div
          className="w-44 flex-shrink-0 flex flex-col py-5 gap-1"
          style={{
            borderRight: "1px solid rgba(255,255,255,0.05)",
            background: "rgba(255,255,255,0.01)",
          }}
        >
          <div className="px-4 mb-3">
            <p className="font-mono text-xs text-muted uppercase tracking-widest">
              Settings
            </p>
          </div>

          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`mx-2 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-sm transition-all duration-150 ${
                activeSection === s.id
                  ? "bg-glow/10 text-white border border-glow/20 shadow-[0_0_15px_var(--glow-color,rgba(0,0,0,0.1))]"
                  : "text-muted hover:text-soft hover:bg-white/4 border border-transparent"
              }`}
            >
              <span>{s.icon}</span>
              <span className="font-display font-500">{s.label}</span>
            </button>
          ))}

          {/* Logout */}
          <div className="mt-auto px-2 pt-4">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-150"
              style={{
                color: confirmLogout ? "#ffffff" : "#ef4444",
                background: confirmLogout
                  ? "rgba(239,68,68,0.2)"
                  : "rgba(239,68,68,0.07)",
                border: `1px solid ${
                  confirmLogout
                    ? "rgba(239,68,68,0.5)"
                    : "rgba(239,68,68,0.15)"
                }`,
              }}
            >
              <span className="font-display font-500 text-center w-full">
                {confirmLogout ? "Confirm?" : "Log out"}
              </span>
            </button>

            {confirmLogout && (
              <button
                onClick={() => setConfirmLogout(false)}
                className="w-full mt-1 text-xs text-muted font-mono hover:text-soft transition-colors py-1"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* Header */}
          <div
            className="flex items-center justify-between px-6 py-5 relative z-10 bg-[rgba(12,12,24,0.95)] backdrop-blur-md"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
          >
            <h2 className="font-display font-700 text-lg text-white">
              {sections.find((s) => s.id === activeSection)?.label}
            </h2>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-card border border-border flex items-center justify-center text-muted hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {sections.map((section) => {
              const ActiveComponent = section.component;
              return activeSection === section.id ? (
                <ActiveComponent key={section.id} />
              ) : null;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
