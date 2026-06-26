import { LogoCircle } from "./UI.jsx";
import { theme, NAV_ITEMS } from "../lib/config.js";

export default function Sidebar({ active, setActive, user, onLogout, onProfileOpen }) {
  return (
    <div style={{
      width: 220, minHeight: "100vh", background: theme.sidebar,
      display: "flex", flexDirection: "column",
      position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100,
    }}>
      {/* Logo — click goes to Dashboard */}
      <button onClick={() => setActive("dashboard")} style={{
        padding: "20px 20px 18px", background: "none", border: "none",
        borderBottom: "1px solid #ffffff14", cursor: "pointer",
        display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left",
      }}>
        <LogoCircle size={40} />
        <div>
          <div className="serif" style={{ color: theme.gold, fontSize: 17, fontWeight: 600, lineHeight: 1.1 }}>
            Vakeel AI
          </div>
          <div style={{ color: "#475569", fontSize: 10 }}>Legal Platform</div>
        </div>
      </button>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: "16px 12px" }}>
        {NAV_ITEMS.map((n) => (
          <button key={n.id} onClick={() => setActive(n.id)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 10,
            padding: "10px 12px", borderRadius: 8, border: "none", cursor: "pointer",
            marginBottom: 4,
            background: active === n.id ? theme.gold + "22" : "transparent",
            color: active === n.id ? theme.gold : "#94A3B8",
            fontSize: 13, fontWeight: active === n.id ? 600 : 400, textAlign: "left",
            borderLeft: active === n.id ? `3px solid ${theme.gold}` : "3px solid transparent",
          }}>
            <span style={{ fontSize: 15 }}>{n.icon}</span> {n.label}
          </button>
        ))}
      </nav>

      {/* Profile — click opens profile modal */}
      <button onClick={onProfileOpen} style={{
        padding: "14px 16px", background: "none", border: "none",
        borderTop: "1px solid #ffffff14", cursor: "pointer",
        width: "100%", textAlign: "left", display: "flex", alignItems: "center", gap: 10,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: "50%", overflow: "hidden",
          border: `2px solid ${theme.gold}44`, background: theme.navyMid,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          {user?.avatar
            ? <img src={user.avatar} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            : <span style={{ fontSize: 14, color: theme.gold, fontWeight: 700 }}>{(user?.name || "A").charAt(0)}</span>
          }
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, color: "#CBD5E1", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {user?.name}
          </div>
          <div style={{ fontSize: 10, color: "#475569" }}>Edit profile →</div>
        </div>
      </button>

      {/* Sign out */}
      <button onClick={onLogout} style={{
        margin: "0 16px 16px", background: "none", border: "1px solid #ffffff14",
        borderRadius: 6, padding: 7, cursor: "pointer", color: "#475569", fontSize: 12,
      }}>
        ← Sign out
      </button>
    </div>
  );
}
