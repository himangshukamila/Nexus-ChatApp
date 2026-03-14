import { useAuth } from "../../context/AuthContext";

export default function AccountSettings() {
  const { user } = useAuth();

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="p-4 rounded-2xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)]">
        <p className="font-display font-semibold text-white">{user?.name}</p>
        <p className="font-mono text-xs text-muted mb-1">@{user?.username}</p>
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 text-xs font-medium border border-green-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse-slow"></span>
          Active now
        </span>
      </div>

      <div className="space-y-3">
        {[
          { label: "Display name", value: user?.name },
          { label: "Username", value: `@${user?.username}` },
          { label: "Email", value: user?.email },
        ].map(({ label, value }) => (
          <div key={label} className="group">
            <p className="text-[10px] text-muted uppercase tracking-widest mb-1 ml-1 font-mono group-hover:text-soft transition-colors">
              {label}
            </p>
            <div className="p-3 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)] text-sm font-medium text-white/90 group-hover:bg-[rgba(255,255,255,0.04)] transition-all">
              {value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
