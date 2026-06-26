import LOGO_SRC from "../assets/logo.js";
import { theme } from "../lib/config.js";

// ─── Logo Circle ──────────────────────────────────────────────────────────────
export function LogoCircle({ size = 64, shadow = false, onClick }) {
  return (
    <div onClick={onClick} style={{
      width: size, height: size, borderRadius: "50%", background: "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      overflow: "hidden", flexShrink: 0, cursor: onClick ? "pointer" : "default",
      boxShadow: shadow ? "0 8px 32px rgba(201,168,76,0.35)" : "0 2px 8px rgba(0,0,0,0.18)",
    }}>
      <img src={LOGO_SRC} alt="Vakeel AI" style={{ width: "90%", height: "90%", objectFit: "contain" }} />
    </div>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = 20 }) {
  return (
    <svg className="spin" width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke={theme.border} strokeWidth="3" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke={theme.gold} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────────
export function Badge({ label, color = theme.info }) {
  return (
    <span style={{
      background: color + "22", color, border: `1px solid ${color}44`,
      borderRadius: 4, padding: "2px 8px", fontSize: 11, fontWeight: 500, whiteSpace: "nowrap",
    }}>
      {label}
    </span>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────
export function Input({ label, value, onChange, type = "text", placeholder = "", disabled = false, hint = "" }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && (
        <label style={{ fontSize: 12, fontWeight: 500, color: theme.muted, display: "block", marginBottom: 5 }}>
          {label}
        </label>
      )}
      <input
        type={type} value={value} onChange={onChange} placeholder={placeholder} disabled={disabled}
        style={{
          width: "100%", padding: "11px 14px", border: `1.5px solid ${theme.border}`,
          borderRadius: 8, fontSize: 14, outline: "none",
          background: disabled ? "#EEE9DF" : theme.bg, color: disabled ? theme.muted : theme.ink,
        }}
      />
      {hint && <div style={{ fontSize: 11, color: theme.info, marginTop: 5, background: theme.info + "11", padding: "5px 10px", borderRadius: 5 }}>{hint}</div>}
    </div>
  );
}

// ─── Gold Button ──────────────────────────────────────────────────────────────
export function GoldBtn({ children, onClick, disabled, fullWidth = false, secondary = false }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      width: fullWidth ? "100%" : "auto", padding: "12px 20px",
      background: secondary ? "transparent" : theme.gold,
      border: secondary ? `1px solid ${theme.gold}` : "none",
      borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer",
      color: secondary ? theme.gold : theme.navy,
      display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
      opacity: disabled ? 0.7 : 1,
    }}>
      {children}
    </button>
  );
}

// ─── Error Box ────────────────────────────────────────────────────────────────
export function ErrBox({ msg }) {
  if (!msg) return null;
  return (
    <div style={{
      background: theme.danger + "11", border: `1px solid ${theme.danger}44`,
      borderRadius: 7, padding: "9px 13px", fontSize: 12, color: theme.danger,
      marginBottom: 14, whiteSpace: "pre-wrap", lineHeight: 1.6,
    }}>
      {msg}
    </div>
  );
}

// ─── Password Strength Indicator ─────────────────────────────────────────────
export function PasswordStrength({ password, errors }) {
  if (!password) return null;
  const total = 5; // uppercase, lowercase, number, special, length
  const passed = total - errors.length;
  const pct = Math.round((passed / total) * 100);
  const color = pct <= 40 ? theme.danger : pct <= 79 ? "#E8A020" : theme.success;
  const label = pct <= 40 ? "Weak" : pct <= 79 ? "Medium" : "Strong";

  return (
    <div style={{ marginTop: -8, marginBottom: 14 }}>
      {/* Bar */}
      <div style={{ height: 4, background: theme.border, borderRadius: 2, marginBottom: 6 }}>
        <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 2, transition: "width 0.3s" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ fontSize: 11, color, fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 11, color: theme.muted }}>{passed}/{total} requirements met</div>
      </div>
      {/* Missing requirements */}
      {errors.length > 0 && (
        <div style={{ marginTop: 8, padding: "8px 12px", background: "#FFF8EC", border: "1px solid #F0D080", borderRadius: 6 }}>
          {errors.map((e, i) => (
            <div key={i} style={{ fontSize: 11, color: "#856404", marginBottom: i < errors.length - 1 ? 3 : 0 }}>
              ✗ {e}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Success Box ─────────────────────────────────────────────────────────────
export function SuccessBox({ msg }) {
  if (!msg) return null;
  return (
    <div style={{
      background: theme.success + "11", border: `1px solid ${theme.success}44`,
      borderRadius: 7, padding: "9px 13px", fontSize: 12, color: theme.success, marginBottom: 14,
    }}>
      ✓ {msg}
    </div>
  );
}
