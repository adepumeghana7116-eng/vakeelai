// ─── Gemini API ───────────────────────────────────────────────────────────────
export const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";


// ─── Theme ────────────────────────────────────────────────────────────────────
export const theme = {
  bg:       "#F5F0E8",
  sidebar:  "#0D1B2A",
  gold:     "#C9A84C",
  navy:     "#0D1B2A",
  navyMid:  "#1A2E42",
  paper:    "#FAF7F2",
  ink:      "#1A1A1A",
  muted:    "#6B6560",
  border:   "#DDD5C8",
  success:  "#2D7A4F",
  danger:   "#B83232",
  info:     "#1A5B8C",
};

// ─── Global CSS ───────────────────────────────────────────────────────────────
export const globalCss = `
  @import url('https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Inter', sans-serif; background: #F5F0E8; color: #1A1A1A; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-thumb { background: #DDD5C8; border-radius: 3px; }
  input, textarea, select { font-family: 'Inter', sans-serif; }
  .serif { font-family: 'EB Garamond', serif; }
  .fade-in { animation: fadeIn 0.35s ease; }
  @keyframes fadeIn { from { opacity:0; transform:translateY(8px);} to { opacity:1; transform:translateY(0);} }
  @keyframes spin { to { transform: rotate(360deg); } }
  .spin { animation: spin 1s linear infinite; }
  @keyframes floatUp { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
  .float { animation: floatUp 3s ease-in-out infinite; }
`;

// ─── Password Validation ──────────────────────────────────────────────────────
export const getPasswordErrors = (password) => {
  const errors = [];
  if (password.length < 8)               errors.push("At least 8 characters");
  if (password.length > 12 && password.length !== 0 && password.length < 8)
                                          errors.push("Maximum 12 characters");
  if (!/[A-Z]/.test(password))           errors.push("At least one uppercase letter (A-Z)");
  if (!/[a-z]/.test(password))           errors.push("At least one lowercase letter (a-z)");
  if (!/[0-9]/.test(password))           errors.push("At least one number (0-9)");
  if (!/[^A-Za-z0-9]/.test(password))   errors.push("At least one special character (!@#$%...)");
  return errors;
};

// ─── Enrollment Number Validation ────────────────────────────────────────────
export const ENROLLMENT_RE = /^[A-Z]{2,3}\/\d{4}\/\d{4}$/;

// ─── Navigation Items ─────────────────────────────────────────────────────────
export const NAV_ITEMS = [
  { id: "dashboard", icon: "⊞", label: "Dashboard" },
  { id: "cases",     icon: "⚖",  label: "Case Files" },
  { id: "analyser",  icon: "🔍", label: "AI Analyser" },
  { id: "hearings",  icon: "📅", label: "Hearings" },
  { id: "clients",   icon: "👤", label: "Clients" },
];
