import { useSettings } from "../../context/SettingsContext";

function Toggle({ label, description, checked, onChange }) {
  const { accentColor } = useSettings();
  
  return (
    <div
      className="flex items-center justify-between p-4 rounded-2xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.06)] hover:bg-[rgba(255,255,255,0.05)] transition-colors cursor-pointer group"
      onClick={onChange}
    >
      <div>
        <p className="text-white text-sm font-medium">{label}</p>
        {description && <p className="text-muted text-xs mt-0.5">{description}</p>}
      </div>

      <div
        className="w-11 h-6 rounded-full relative transition-colors duration-300 shadow-inner flex-shrink-0"
        style={{ background: checked ? accentColor : "rgba(255,255,255,0.1)" }}
      >
        <span
          className="absolute top-1 bottom-1 w-4 rounded-full bg-white transition-all duration-300 shadow-sm"
          style={{
            left: checked ? "calc(100% - 20px)" : "4px",
          }}
        />
        {/* Glow effect when active */}
        {checked && (
          <div 
            className="absolute inset-0 rounded-full blur-md opacity-40 mix-blend-screen"
            style={{ background: accentColor }}
          />
        )}
      </div>
    </div>
  );
}

export default function NotificationSettings() {
  const { notifications, setNotifications, sounds, setSounds } = useSettings();

  return (
    <div className="space-y-4 animate-fade-in">
      <p className="text-[10px] text-muted uppercase tracking-widest font-mono mb-2 ml-1">
        Alert Preferences
      </p>

      <Toggle
        label="Message Notifications"
        description="Receive visual popup alerts when you get a new message"
        checked={notifications}
        onChange={() => setNotifications(!notifications)}
      />

      <Toggle
        label="Sound Effects"
        description="Play audio cues for incoming messages and actions"
        checked={sounds}
        onChange={() => setSounds(!sounds)}
      />
    </div>
  );
}
