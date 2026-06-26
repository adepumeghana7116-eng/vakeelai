import { useState } from "react";
import { Badge } from "../components/UI.jsx";
import { theme } from "../lib/config.js";

export default function Clients() {
  const [showAdd, setShowAdd] = useState(false);
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", notes: "" });
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const inputStyle = { width: "100%", padding: "8px 10px", border: `1px solid ${theme.border}`, borderRadius: 6, fontSize: 13, background: theme.bg };

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
        <div>
          <h2 className="serif" style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>Clients</h2>
          <p style={{ color: theme.muted, fontSize: 13 }}>Manage client details and case associations</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} style={{ background: theme.gold, border: "none", borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontWeight: 600, fontSize: 13, color: theme.navy }}>
          + Add Client
        </button>
      </div>

      {showAdd && (
        <div className="fade-in" style={{ background: theme.paper, border: `1px solid ${theme.gold}55`, borderRadius: 12, padding: 20, marginBottom: 20 }}>
          <h4 style={{ marginBottom: 14, fontSize: 14 }}>Register New Client</h4>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[["Full Name / Company", "name"], ["Phone", "phone"], ["Email", "email"], ["Address", "address"]].map(([lbl, key]) => (
              <div key={key}>
                <label style={{ fontSize: 11, color: theme.muted, display: "block", marginBottom: 4 }}>{lbl}</label>
                <input value={form[key]} onChange={f(key)} style={inputStyle} />
              </div>
            ))}
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ fontSize: 11, color: theme.muted, display: "block", marginBottom: 4 }}>Notes</label>
              <textarea value={form.notes} onChange={f("notes")} rows={2} style={{ ...inputStyle, resize: "vertical" }} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <button onClick={() => {
              if (form.name.trim()) {
                setClients([...clients, { ...form, id: Date.now(), cases: 0 }]);
                setShowAdd(false);
                setForm({ name: "", phone: "", email: "", address: "", notes: "" });
              }
            }} style={{ background: theme.gold, border: "none", borderRadius: 6, padding: "8px 16px", cursor: "pointer", fontWeight: 600, fontSize: 13, color: theme.navy }}>
              Save Client
            </button>
            <button onClick={() => setShowAdd(false)} style={{ background: "none", border: `1px solid ${theme.border}`, borderRadius: 6, padding: "8px 16px", cursor: "pointer", fontSize: 13 }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gap: 12 }}>
        {clients.length === 0 && (
          <div style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, padding: "40px 20px", textAlign: "center", color: theme.muted, fontSize: 13 }}>
            No clients added yet. Click "+ Add Client" to register your first client.
          </div>
        )}
        {clients.map((c) => (
          <div key={c.id} style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, padding: 20, display: "flex", gap: 16, alignItems: "flex-start" }}>
            <div style={{ width: 46, height: 46, background: theme.navy, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: theme.gold, flexShrink: 0 }}>
              {c.name.charAt(0).toUpperCase()}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{c.name}</div>
              <div style={{ display: "flex", gap: 16, fontSize: 12, color: theme.muted, marginBottom: 6, flexWrap: "wrap" }}>
                {c.phone && <span>📞 {c.phone}</span>}
                {c.email && <span>✉️ {c.email}</span>}
              </div>
              {c.address && <div style={{ fontSize: 12, color: theme.muted, marginBottom: 8 }}>📍 {c.address}</div>}
              {c.notes && (
                <div style={{ fontSize: 12, background: theme.gold + "11", color: theme.gold, padding: "5px 10px", borderRadius: 6, display: "inline-block" }}>
                  💬 {c.notes}
                </div>
              )}
            </div>
            <Badge label={`${c.cases} case${c.cases !== 1 ? "s" : ""}`} color={theme.info} />
          </div>
        ))}
      </div>
    </div>
  );
}
