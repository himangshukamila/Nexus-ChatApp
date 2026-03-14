import { useSettings } from "../../context/SettingsContext";

const ACCENT_COLORS = [
  { name: "Orange", value: "#ff6b2b", label: "🔥" },
  { name: "Cyan", value: "#00e5ff", label: "💎" },
  { name: "Purple", value: "#a855f7", label: "🪄" },
  { name: "Green", value: "#22c55e", label: "🌿" },
  { name: "Pink", value: "#ec4899", label: "🌸" },
  { name: "Gold", value: "#f59e0b", label: "⭐" },
];

export default function AppearanceSettings() {
  const { accentColor, setAccentColor } = useSettings();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-[10px] text-muted uppercase tracking-widest font-mono mb-3 ml-1">
          Theme Accent Color
        </p>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {ACCENT_COLORS.map((c) => {
            const isActive = accentColor === c.value;
            return (
              <button
                key={c.value}
                onClick={() => setAccentColor(c.value)}
                title={c.name}
                className="group relative aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 transition-all duration-300 overflow-hidden"
                style={{
                  background: isActive ? `${c.value}20` : "rgba(255,255,255,0.02)",
                  border: `2px solid ${isActive ? c.value : "transparent"}`,
                  boxShadow: isActive ? `0 0 20px ${c.value}15` : "none",
                }}
              >
                <span className="text-2xl drop-shadow-lg z-10 transition-transform duration-300 group-hover:scale-110">
                  {c.label}
                </span>
                
                {/* Glow blast behind emoji */}
                {isActive && (
                  <div 
                    className="absolute inset-0 opacity-40 blur-xl mix-blend-screen"
                    style={{ background: `radial-gradient(circle at center, ${c.value}, transparent 70%)` }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
      
      <div className="p-4 rounded-xl bg-gradient-to-br from-[rgba(255,255,255,0.03)] to-[rgba(255,255,255,0.01)] border border-white/5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)` }}>
            ✨
          </div>
          <div>
            <p className="text-sm font-medium text-white">Theme Preview</p>
            <p className="text-xs text-muted">Your app reflects this color instantly.</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <div className="px-4 py-1.5 rounded-lg text-xs font-medium text-white border border-transparent shadow-lg" style={{ background: accentColor, boxShadow: `0 0 12px ${accentColor}40` }}>
            Primary Button
          </div>
          <div className="px-4 py-1.5 rounded-lg text-xs font-medium bg-transparent" style={{ color: accentColor, border: `1px solid ${accentColor}80` }}>
            Outline Button
          </div>
        </div>
      </div>
    </div>
  );
}
