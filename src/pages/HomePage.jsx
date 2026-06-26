import { LogoCircle } from "../components/UI.jsx";
import { theme } from "../lib/config.js";

export default function HomePage({ onSignIn, onSignUp }) {
  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(160deg, ${theme.navy} 0%, ${theme.navyMid} 55%, ${theme.navy} 100%)`, display: "flex", flexDirection: "column" }}>

      {/* Nav */}
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 48px", borderBottom: "1px solid #ffffff12" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <LogoCircle size={44} />
          <div>
            <div className="serif" style={{ color: theme.gold, fontSize: 22, fontWeight: 600 }}>Vakeel AI</div>
            <div style={{ color: "#64748B", fontSize: 10 }}>Legal Intelligence Platform · Hyderabad</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onSignUp} style={{ background: "transparent", border: `1px solid ${theme.gold}55`, borderRadius: 8, padding: "9px 20px", cursor: "pointer", fontSize: 13, color: "#94A3B8" }}>
            Sign Up
          </button>
          <button onClick={onSignIn} style={{ background: theme.gold, border: "none", borderRadius: 8, padding: "9px 22px", cursor: "pointer", fontWeight: 700, fontSize: 13, color: theme.navy }}>
            Sign In →
          </button>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 24px", textAlign: "center" }}>
        <div className="float" style={{ marginBottom: 36 }}>
          <LogoCircle size={120} shadow={true} />
        </div>

        <div style={{ background: `${theme.gold}22`, border: `1px solid ${theme.gold}44`, borderRadius: 20, padding: "5px 16px", fontSize: 12, color: theme.gold, marginBottom: 20, display: "inline-block" }}>
          AI-Powered Legal Intelligence · Hyderabad, Telangana
        </div>

        <h1 className="serif fade-in" style={{ color: "#fff", fontSize: 52, fontWeight: 600, lineHeight: 1.15, marginBottom: 16, maxWidth: 680 }}>
          Your Digital Legal<br />
          <span style={{ color: theme.gold }}>Workspace</span>
        </h1>

        <p style={{ color: "#94A3B8", fontSize: 16, lineHeight: 1.8, maxWidth: 540, marginBottom: 44 }}>
          Analyse case documents instantly, extract key sections & arguments,
          find similar judgements across Indian courts — all in one place.
        </p>

        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
          <button onClick={onSignUp} style={{ background: theme.gold, border: "none", borderRadius: 10, padding: "14px 36px", cursor: "pointer", fontWeight: 700, fontSize: 15, color: theme.navy }}>
            Get Started
          </button>
          <button onClick={onSignIn} style={{ background: "transparent", border: `1px solid ${theme.gold}55`, borderRadius: 10, padding: "14px 28px", cursor: "pointer", fontSize: 15, color: "#94A3B8" }}>
            Sign In
          </button>
        </div>

        {/* Feature pills */}
        <div style={{ display: "flex", gap: 12, marginTop: 56, flexWrap: "wrap", justifyContent: "center" }}>
          {["📄 Scanned Doc OCR", "⚖ Legal Section Analysis", "🔍 Similar Case Search", "📅 Hearing Tracker", "👤 Client Manager"].map((f) => (
            <div key={f} style={{ background: "#ffffff0D", border: "1px solid #ffffff18", borderRadius: 20, padding: "8px 16px", fontSize: 12, color: "#CBD5E1" }}>
              {f}
            </div>
          ))}
        </div>
      </div>

      <div style={{ textAlign: "center", padding: 20, color: "#334155", fontSize: 11 }}>
        © 2024 Vakeel AI · Confidential Advocate Workspace
      </div>
    </div>
  );
}
