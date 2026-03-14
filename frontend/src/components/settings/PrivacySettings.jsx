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
        <p className="text-muted text-xs mt-0.5">{description}</p>
      </div>

      <div
        className="w-11 h-6 rounded-full relative transition-colors duration-300 shadow-inner flex-shrink-0"
        style={{ background: checked ? accentColor : "rgba(255,255,255,0.1)" }}
      >
        <span
          className="absolute top-1 bottom-1 w-4 rounded-full bg-white transition-all duration-300 shadow-sm"
          style={{ left: checked ? "calc(100% - 20px)" : "4px" }}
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

export default function PrivacySettings() {
  const { privacy, updatePrivacy } = useSettings();

  return (
    <div className="space-y-4 animate-fade-in">
      <p className="text-[10px] text-muted uppercase tracking-widest font-mono mb-2 ml-1">
        Visibility & Data
      </p>

      {[
        {
          key: "readReceipts",
          label: "Read Receipts",
          description: "Let others see when you've read their messages",
        },
        {
          key: "onlineStatus",
          label: "Online Status",
          description: "Show when you're active to your contacts",
        },
        {
          key: "lastSeen",
          label: "Last Seen",
          description: "Show when you were last active",
        },
      ].map(({ key, label, description }) => (
        <Toggle
          key={key}
          label={label}
          description={description}
          checked={privacy[key]}
          onChange={() => updatePrivacy(key, !privacy[key])}
        />
      ))}
      
      <div className="mt-6 p-4 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.04)] text-xs text-muted leading-relaxed">
        <span className="text-white font-medium">Note:</span> Changing visibility settings may take up to 24 hours to fully propagate across all active peer connections. Nexus utilizes end-to-end encryption to guarantee your data security.
      </div>
    </div>
  );
}
