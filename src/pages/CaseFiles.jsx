import { useState } from "react";
import { Badge } from "../components/UI.jsx";
import { theme } from "../lib/config.js";

export default function CaseFiles({ setActive, setAnalyserCase, cases, onAddCase }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [newCase, setNewCase] = useState({ caseNo: "", title: "", client: "", court: "", type: "Civil", status: "Active", nextHearing: "", sections: [] });

  const types = ["All", "Criminal", "Civil", "Writ", "Labour"];
  const filtered = cases.filter((c) =>
    (filter === "All" || c.type === filter) &&
    (c.title?.toLowerCase().includes(search.toLowerCase()) ||
     c.caseNo?.toLowerCase().includes(search.toLowerCase()) ||
     c.client?.toLowerCase().includes(search.toLowerCase()))
  );

  const inputStyle = { width: "100%", padding: "8px 10px", border: `1px solid ${theme.border}`, borderRadius: 6, fontSize: 13, background: theme.bg };

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
        <div>
          <h2 className="serif" style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>Case Files</h2>
          <p style={{ color: theme.muted, fontSize: 13 }}>{cases.length} total case{cases.length !== 1 ? "s" : ""}</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} style={{ background: theme.gold, border: "none", borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontWeight: 600, fontSize: 13, color: theme.navy }}>
          + New Case
        </button>
      </div>

      {showAdd && (
        <div className="fade-in" style={{ background: theme.paper, border: `1px solid ${theme.gold}55`, borderRadius: 12, padding: 20, marginBottom: 20 }}>
          <h4 style={{ marginBottom: 14, fontSize: 14 }}>Register New Case</h4>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[["Case No.", "caseNo"], ["Title", "title"], ["Client Name", "client"], ["Court", "court"]].map(([lbl, key]) => (
              <div key={key}>
                <label style={{ fontSize: 11, color: theme.muted, display: "block", marginBottom: 4 }}>{lbl}</label>
                <input value={newCase[key]} onChange={(e) => setNewCase({ ...newCase, [key]: e.target.value })} style={inputStyle} />
              </div>
            ))}
            <div>
              <label style={{ fontSize: 11, color: theme.muted, display: "block", marginBottom: 4 }}>Type</label>
              <select value={newCase.type} onChange={(e) => setNewCase({ ...newCase, type: e.target.value })} style={inputStyle}>
                {["Civil", "Criminal", "Writ", "Labour", "Family", "Property"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: theme.muted, display: "block", marginBottom: 4 }}>Status</label>
              <select value={newCase.status} onChange={(e) => setNewCase({ ...newCase, status: e.target.value })} style={inputStyle}>
                {["Active", "Judgment Pending", "Closed"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: theme.muted, display: "block", marginBottom: 4 }}>Next Hearing Date</label>
              <input type="date" value={newCase.nextHearing} onChange={(e) => setNewCase({ ...newCase, nextHearing: e.target.value })} style={inputStyle} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <button onClick={() => {
              if (newCase.caseNo && newCase.title) {
                onAddCase({ ...newCase, id: Date.now() });
                setShowAdd(false);
                setNewCase({ caseNo: "", title: "", client: "", court: "", type: "Civil", status: "Active", nextHearing: "", sections: [] });
              }
            }} style={{ background: theme.gold, border: "none", borderRadius: 6, padding: "8px 16px", cursor: "pointer", fontWeight: 600, fontSize: 13, color: theme.navy }}>
              Save Case
            </button>
            <button onClick={() => setShowAdd(false)} style={{ background: "none", border: `1px solid ${theme.border}`, borderRadius: 6, padding: "8px 16px", cursor: "pointer", fontSize: 13 }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Search + filter */}
      <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search cases, clients..."
          style={{ flex: 1, padding: "9px 14px", border: `1px solid ${theme.border}`, borderRadius: 8, fontSize: 13, background: theme.paper }} />
        <div style={{ display: "flex", gap: 6 }}>
          {types.map((t) => (
            <button key={t} onClick={() => setFilter(t)} style={{
              padding: "7px 12px", borderRadius: 6,
              border: `1px solid ${filter === t ? theme.gold : theme.border}`,
              background: filter === t ? theme.gold + "22" : "transparent",
              color: filter === t ? theme.gold : theme.muted,
              fontSize: 12, cursor: "pointer", fontWeight: filter === t ? 600 : 400,
            }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: theme.bg }}>
              {["Case No.", "Title", "Client", "Court", "Type", "Status", "Next Hearing", "Actions"].map((h) => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: theme.muted, borderBottom: `1px solid ${theme.border}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8} style={{ padding: "40px 20px", textAlign: "center", color: theme.muted, fontSize: 13 }}>
                No cases found. Click "+ New Case" to add your first case.
              </td></tr>
            )}
            {filtered.map((c, i) => (
              <tr key={c.id} style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${theme.border}` : "none" }}
                onMouseEnter={(e) => e.currentTarget.style.background = theme.bg}
                onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                <td style={{ padding: "12px 16px", fontSize: 12, fontWeight: 600, color: theme.info }}>{c.caseNo}</td>
                <td style={{ padding: "12px 16px", fontSize: 13, maxWidth: 180 }}>{c.title}</td>
                <td style={{ padding: "12px 16px", fontSize: 12, color: theme.muted }}>{c.client}</td>
                <td style={{ padding: "12px 16px", fontSize: 11, color: theme.muted, maxWidth: 140 }}>{c.court}</td>
                <td style={{ padding: "12px 16px" }}><Badge label={c.type} color={theme.info} /></td>
                <td style={{ padding: "12px 16px" }}>
                  <Badge label={c.status} color={c.status === "Active" ? theme.success : c.status === "Judgment Pending" ? theme.gold : theme.muted} />
                </td>
                <td style={{ padding: "12px 16px", fontSize: 12, color: theme.muted }}>{c.nextHearing || "—"}</td>
                <td style={{ padding: "12px 16px" }}>
                  <button onClick={() => { setAnalyserCase(c); setActive("analyser"); }}
                    style={{ background: theme.gold + "22", border: `1px solid ${theme.gold}44`, borderRadius: 6, padding: "5px 10px", cursor: "pointer", fontSize: 11, color: theme.gold, fontWeight: 600 }}>
                    Analyse
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
