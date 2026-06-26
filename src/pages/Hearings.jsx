import { useState } from "react";
import { Badge } from "../components/UI.jsx";
import { theme } from "../lib/config.js";

export default function Hearings({ hearings, onAddHearing }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ caseNo: "", date: "", time: "", court: "", judge: "", notes: "" });
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const inputStyle = { width: "100%", padding: "8px 10px", border: `1px solid ${theme.border}`, borderRadius: 6, fontSize: 13, background: theme.bg };

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
        <div>
          <h2 className="serif" style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>Court Hearings</h2>
          <p style={{ color: theme.muted, fontSize: 13 }}>Track all scheduled hearings</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} style={{ background: theme.gold, border: "none", borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontWeight: 600, fontSize: 13, color: theme.navy }}>
          + Add Hearing
        </button>
      </div>

      {showAdd && (
        <div className="fade-in" style={{ background: theme.paper, border: `1px solid ${theme.gold}55`, borderRadius: 12, padding: 20, marginBottom: 20 }}>
          <h4 style={{ marginBottom: 14, fontSize: 14 }}>Schedule New Hearing</h4>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            {[["Case No.", "caseNo", "text"], ["Date", "date", "date"], ["Time", "time", "text"], ["Court No.", "court", "text"], ["Judge", "judge", "text"], ["Notes", "notes", "text"]].map(([lbl, key, type]) => (
              <div key={key}>
                <label style={{ fontSize: 11, color: theme.muted, display: "block", marginBottom: 4 }}>{lbl}</label>
                <input type={type} value={form[key]} onChange={f(key)} placeholder={key === "time" ? "e.g. 10:30 AM" : ""} style={inputStyle} />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <button onClick={() => {
              if (form.caseNo) {
                onAddHearing({ ...form, id: Date.now() });
                setForm({ caseNo: "", date: "", time: "", court: "", judge: "", notes: "" });
                setShowAdd(false);
              }
            }} style={{ background: theme.gold, border: "none", borderRadius: 6, padding: "8px 16px", cursor: "pointer", fontWeight: 600, fontSize: 13, color: theme.navy }}>
              Save Hearing
            </button>
            <button onClick={() => setShowAdd(false)} style={{ background: "none", border: `1px solid ${theme.border}`, borderRadius: 6, padding: "8px 16px", cursor: "pointer", fontSize: 13 }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gap: 12 }}>
        {hearings.length === 0 && (
          <div style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, padding: "40px 20px", textAlign: "center", color: theme.muted, fontSize: 13 }}>
            No hearings scheduled yet. Click "+ Add Hearing" to schedule one.
          </div>
        )}
        {hearings.map((h) => (
          <div key={h.id} style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, padding: 20, display: "flex", gap: 20, alignItems: "flex-start" }}>
            <div style={{ background: theme.navy, borderRadius: 10, padding: "12px 16px", textAlign: "center", minWidth: 64 }}>
              <div className="serif" style={{ fontSize: 26, fontWeight: 600, color: theme.gold }}>{h.date?.split("-")[2] || "—"}</div>
              <div style={{ fontSize: 11, color: "#94A3B8" }}>{h.date?.split("-").slice(0, 2).join("-") || "Date TBD"}</div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <div style={{ fontWeight: 700, fontSize: 16, color: theme.info }}>{h.caseNo}</div>
                <Badge label={h.time || "TBD"} color={theme.gold} />
              </div>
              {h.judge && <div style={{ fontSize: 13, marginBottom: 4 }}>{h.judge}</div>}
              <div style={{ fontSize: 12, color: theme.muted, marginBottom: h.notes ? 8 : 0 }}>{h.court}</div>
              {h.notes && (
                <div style={{ fontSize: 12, background: theme.info + "11", color: theme.info, padding: "6px 10px", borderRadius: 6, display: "inline-block" }}>
                  📌 {h.notes}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
