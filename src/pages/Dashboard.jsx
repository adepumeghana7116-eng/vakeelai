import { theme } from "../lib/config.js";

export default function Dashboard({ setActive, cases, hearings, user }) {
  const activeCount = cases.filter((c) => c.status === "Active").length;
  const upcomingCount = hearings.length;
  const totalCount = cases.length;

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return "Good morning";
    if (hrs < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
        <div style={{ width: 52, height: 52, borderRadius: "50%", overflow: "hidden", border: `2px solid ${theme.gold}`, background: theme.navy, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {user?.avatar
            ? <img src={user.avatar} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            : <span style={{ fontSize: 20, color: theme.gold, fontWeight: 700 }}>{(user?.name || "A").charAt(0)}</span>
          }
        </div>
        <div>
          <h2 className="serif" style={{ fontSize: 26, fontWeight: 600, marginBottom: 2 }}>{getGreeting()}, {user?.name || "Advocate"}</h2>
          <p style={{ color: theme.muted, fontSize: 13 }}>Here's your workspace overview</p>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Active Cases", value: activeCount, color: theme.success, icon: "⚖" },
          { label: "Upcoming Hearings", value: upcomingCount, color: theme.info, icon: "📅" },
          { label: "Total Files", value: totalCount, color: theme.gold, icon: "📁" },
        ].map((s) => (
          <div key={s.label} style={{ background: theme.paper, borderRadius: 12, padding: "20px 24px", border: `1px solid ${theme.border}`, display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 44, height: 44, background: s.color + "18", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 600, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: theme.muted }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Hearings panel */}
      <div style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, marginBottom: 20 }}>
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${theme.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>Upcoming Hearings</h3>
          <button onClick={() => setActive("hearings")} style={{ fontSize: 12, color: theme.gold, background: "none", border: "none", cursor: "pointer" }}>View all →</button>
        </div>
        {hearings.length === 0 ? (
          <div style={{ padding: "28px 20px", textAlign: "center", color: theme.muted, fontSize: 13 }}>No hearings scheduled yet.</div>
        ) : (
          hearings.slice(0, 3).map((h, i) => (
            <div key={h.id} style={{ padding: "14px 20px", borderBottom: i < Math.min(hearings.length, 3) - 1 ? `1px solid ${theme.border}` : "none", display: "flex", gap: 16, alignItems: "center" }}>
              <div style={{ background: theme.gold + "18", borderRadius: 8, padding: "6px 10px", textAlign: "center", minWidth: 48 }}>
                <div style={{ fontSize: 18, fontWeight: 700, color: theme.gold }}>{h.date?.split("-")[2] || "—"}</div>
                <div style={{ fontSize: 10, color: theme.muted }}>{h.date?.split("-").slice(0, 2).join("-") || ""}</div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{h.caseNo}</div>
                <div style={{ fontSize: 12, color: theme.muted }}>{h.court} · {h.time}</div>
                {h.notes && <div style={{ fontSize: 11, color: theme.info, marginTop: 2 }}>{h.notes}</div>}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Quick actions */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <button onClick={() => setActive("analyser")} style={{ background: theme.gold, border: "none", borderRadius: 10, padding: "16px 20px", cursor: "pointer", textAlign: "left", color: theme.navy }}>
          <div style={{ fontSize: 20, marginBottom: 6 }}>🔍</div>
          <div style={{ fontWeight: 600, fontSize: 14 }}>Analyse Document</div>
          <div style={{ fontSize: 11, opacity: 0.7 }}>Upload & extract case insights</div>
        </button>
        <button onClick={() => setActive("cases")} style={{ background: theme.paper, border: `1px solid ${theme.border}`, borderRadius: 10, padding: "16px 20px", cursor: "pointer", textAlign: "left" }}>
          <div style={{ fontSize: 20, marginBottom: 6 }}>⚖</div>
          <div style={{ fontWeight: 600, fontSize: 14 }}>View Cases</div>
          <div style={{ fontSize: 11, color: theme.muted }}>Manage all case files</div>
        </button>
      </div>
    </div>
  );
}
