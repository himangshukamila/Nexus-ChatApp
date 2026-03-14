import { createContext, useContext, useState, useEffect } from "react";
import api from "../api";

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
  const [accentColor, setAccentColor] = useState(() => {
    return localStorage.getItem("nexus_accent_color") || "#ff6b2b";
  });

  const [notifications, setNotifications] = useState(() => {
    return localStorage.getItem("nexus_notifications") !== "false";
  });

  const [sounds, setSounds] = useState(() => {
    return localStorage.getItem("nexus_sounds") === "true";
  });

  const [privacy, setPrivacy] = useState(() => {
    const saved = localStorage.getItem("nexus_privacy");
    if (saved) return JSON.parse(saved);
    return {
      readReceipts: true,
      onlineStatus: true,
      lastSeen: false,
    };
  });

  useEffect(() => {
    localStorage.setItem("nexus_accent_color", accentColor);
    document.documentElement.style.setProperty("--glow-color", accentColor);
    
    // Injecting RGB for alpha/shadow compatibility
    const hexToRgb = (hex) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : "255, 107, 43";
    };
    document.documentElement.style.setProperty("--glow-color-rgb", hexToRgb(accentColor));
  }, [accentColor]);

  useEffect(() => {
    localStorage.setItem("nexus_notifications", notifications);
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem("nexus_sounds", sounds);
  }, [sounds]);

  useEffect(() => {
    localStorage.setItem("nexus_privacy", JSON.stringify(privacy));
  }, [privacy]);

  const updatePrivacy = async (key, value) => {
    // Optimistic UI update
    setPrivacy((prev) => ({ ...prev, [key]: value }));

    try {
      await api.patch('/users/privacy', { [key]: value });
    } catch (e) {
      console.error('Failed to sync privacy setting:', e);
      // Revert on failure
      setPrivacy((prev) => ({ ...prev, [key]: !value }));
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        accentColor,
        setAccentColor,
        notifications,
        setNotifications,
        sounds,
        setSounds,
        privacy,
        updatePrivacy,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
};
