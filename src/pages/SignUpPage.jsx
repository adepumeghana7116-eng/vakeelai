import { useState, useEffect } from "react";
import { LogoCircle, Spinner, GoldBtn, ErrBox } from "../components/UI.jsx";
import { theme, ENROLLMENT_RE, getPasswordErrors } from "../lib/config.js";
import { supabaseAuth } from "../lib/supabase.js";

// ── Live password requirement checker ────────────────────────────────────────
function PasswordChecker({ password }) {
  if (!password) return null;

  const checks = [
    { label: "Minimum 8 characters",          met: password.length >= 8 },
    { label: "One uppercase letter (A-Z)",     met: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a-z)",     met: /[a-z]/.test(password) },
    { label: "One number (0-9)",               met: /[0-9]/.test(password) },
    { label: "One special character (!@#$%)",  met: /[^A-Za-z0-9]/.test(password) },
  ];

  const metCount = checks.filter(c => c.met).length;
  const pct      = Math.round((metCount / checks.length) * 100);
  const barColor = pct <= 40 ? "#B83232" : pct <= 79 ? "#E8A020" : "#2D7A4F";
  const strength = pct <= 40 ? "Weak" : pct <= 79 ? "Medium" : "Strong";

  return (
    <div style={{ marginBottom: 14 }}>
      {/* Strength bar */}
      <div style={{ height: 5, background: "#DDD5C8", borderRadius: 3, marginBottom: 6 }}>
        <div style={{
          height: "100%", width: pct + "%",
          background: barColor, borderRadius: 3,
          transition: "width 0.3s ease, background 0.3s ease",
        }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontSize: 11, color: barColor, fontWeight: 600 }}>{strength}</span>
        <span style={{ fontSize: 11, color: "#6B6560" }}>{metCount} / {checks.length} requirements met</span>
      </div>

      {/* Requirement checklist */}
      <div style={{ background: "#FFF8EC", border: "1px solid #F0D080", borderRadius: 7, padding: "10px 12px" }}>
        {checks.map((c, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 8,
            marginBottom: i < checks.length - 1 ? 6 : 0,
          }}>
            <span style={{
              fontSize: 13, fontWeight: 700, lineHeight: 1,
              color: c.met ? "#2D7A4F" : "#B83232",
            }}>
              {c.met ? "✓" : "✗"}
            </span>
            <span style={{
              fontSize: 12,
              color: c.met ? "#2D7A4F" : "#856404",
              textDecoration: c.met ? "line-through" : "none",
            }}>
              {c.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}


export default function SignUpPage({ onBack, onSuccess }) {
  const [form, setForm] = useState({
    fullName: "", enrollment: "", email: "", password: "", confirmPassword: "",
  });
  const [loading, setLoading]       = useState(false);
  const [err, setErr]               = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const f = key => e => setForm({ ...form, [key]: e.target.value });

  const inputStyle = {
    width: "100%", padding: "11px 14px",
    border: "1.5px solid #DDD5C8", borderRadius: 8,
    fontSize: 14, outline: "none",
    background: "#F5F0E8", color: "#1A1A1A",
  };

  // ── Helper: Supabase signUp with timeout ────────────────────────────────────
  const signUpWithTimeout = (email, password, metadata, timeoutMs = 12000) => {
    return Promise.race([
      supabaseAuth.signUp({ email, password, options: { data: metadata } }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("SIGNUP_TIMEOUT")), timeoutMs)
      ),
    ]);
  };

  // ── Step 1: Validate form & Register in Supabase directly ────────────────────
  const handleSignUp = async () => {
    setErr("");
    setSuccessMsg("");

    if (!form.fullName.trim()) {
      setErr("Please enter your full name"); return;
    }

    const enrollUpper = form.enrollment.trim().toUpperCase();
    if (!ENROLLMENT_RE.test(enrollUpper)) {
      setErr("Enrollment number must be in format: STATE/YEAR/NUMBER  e.g. TS/2018/4521"); return;
    }

    if (!form.email.trim().includes("@") || !form.email.trim().includes(".")) {
      setErr("Please enter a valid email address"); return;
    }

    const pwErrors = getPasswordErrors(form.password);
    if (pwErrors.length > 0) {
      setErr("Password is missing: " + pwErrors.join("  ·  ")); return;
    }

    if (form.password !== form.confirmPassword) {
      setErr("Passwords do not match"); return;
    }

    setLoading(true);
    setSuccessMsg("Registering your account...");

    const email    = form.email.trim().toLowerCase();
    const password = form.password;
    const metadata = {
      full_name:         form.fullName.trim(),
      enrollment_number: enrollUpper,
    };

    try {
      // Try to register in Supabase (may timeout if SMTP is broken)
      const { data, error } = await signUpWithTimeout(email, password, metadata);

      if (error) {
        const msg = (error.message || "").toLowerCase();
        if (msg.includes("already") || msg.includes("registered") || msg.includes("exists")) {
          // User already exists — try signing in directly
          setSuccessMsg("Account exists — signing you in...");
          const signIn = await supabaseAuth.signInWithPassword({ email, password });
          if (signIn.error) {
            setErr("This email is already registered. Please use Sign In instead.");
            setLoading(false); setSuccessMsg("");
            return;
          }
          const meta = signIn.data?.user?.user_metadata || {};
          onSuccess({
            name:       meta.full_name          || form.fullName.trim(),
            email:      signIn.data?.user?.email || email,
            enrollment: meta.enrollment_number  || enrollUpper,
            token:      signIn.data?.access_token || "",
            userId:     signIn.data?.user?.id    || "",
            avatar:     meta.avatar_url         || null,
          });
          return;
        }

        // Check if it's an upstream/SMTP timeout error — user was likely created
        if (msg.includes("upstream") || msg.includes("timeout") || msg.includes("sending")) {
          setSuccessMsg("Account created — signing you in...");
          // Wait a moment for Supabase to finish creating the user
          await new Promise(resolve => setTimeout(resolve, 1500));
          const signIn = await supabaseAuth.signInWithPassword({ email, password });
          if (signIn.data?.access_token) {
            const meta = signIn.data?.user?.user_metadata || {};
            onSuccess({
              name:       meta.full_name          || form.fullName.trim(),
              email:      signIn.data?.user?.email || email,
              enrollment: meta.enrollment_number  || enrollUpper,
              token:      signIn.data?.access_token || "",
              userId:     signIn.data?.user?.id    || "",
              avatar:     meta.avatar_url         || null,
            });
            return;
          }
          // signIn also failed — show error
          setErr("Registration may have succeeded, but login failed. Please try Sign In.");
          setLoading(false); setSuccessMsg("");
          return;
        }

        // Other errors
        setErr(error.message || "Sign up failed. Please try again.");
        setLoading(false); setSuccessMsg("");
        return;
      }

      // SignUp succeeded without timeout
      // Check if we got a session token (mailer_autoconfirm may be off)
      const token = data?.access_token || data?.session?.access_token;
      if (token) {
        const userObj = data?.user || data?.session?.user || {};
        const meta = userObj?.user_metadata || {};
        onSuccess({
          name:       meta.full_name          || form.fullName.trim(),
          email:      userObj?.email          || email,
          enrollment: meta.enrollment_number  || enrollUpper,
          token:      token,
          userId:     userObj?.id             || "",
          avatar:     meta.avatar_url         || null,
        });
        return;
      }

      // No token returned (email confirm required) — try signInWithPassword
      setSuccessMsg("Account created — signing you in...");
      await new Promise(resolve => setTimeout(resolve, 1000));
      const signIn = await supabaseAuth.signInWithPassword({ email, password });
      if (signIn.data?.access_token) {
        const meta = signIn.data?.user?.user_metadata || {};
        onSuccess({
          name:       meta.full_name          || form.fullName.trim(),
          email:      signIn.data?.user?.email || email,
          enrollment: meta.enrollment_number  || enrollUpper,
          token:      signIn.data?.access_token || "",
          userId:     signIn.data?.user?.id    || "",
          avatar:     meta.avatar_url         || null,
        });
        return;
      }

      // If signIn also didn't work, the user needs to confirm email via Supabase
      setErr("Account created! But email confirmation is required by Supabase. Please check your email or ask the admin to disable 'Confirm email' in Supabase → Authentication → Providers → Email.");
      setLoading(false); setSuccessMsg("");

    } catch (e) {
      // Handle timeout from our Promise.race wrapper
      if (e.message === "SIGNUP_TIMEOUT") {
        setSuccessMsg("Supabase is slow — attempting to sign you in...");
        await new Promise(resolve => setTimeout(resolve, 2000));
        const signIn = await supabaseAuth.signInWithPassword({ email, password });
        if (signIn.data?.access_token) {
          const meta = signIn.data?.user?.user_metadata || {};
          onSuccess({
            name:       meta.full_name          || form.fullName.trim(),
            email:      signIn.data?.user?.email || email,
            enrollment: meta.enrollment_number  || enrollUpper,
            token:      signIn.data?.access_token || "",
            userId:     signIn.data?.user?.id    || "",
            avatar:     meta.avatar_url         || null,
          });
          return;
        }
        setErr("Registration timed out. The account may have been created. Please try Sign In.");
      } else {
        console.error("Unexpected signup error:", e);
        setErr(`Unexpected error: ${e.message}`);
      }
      setLoading(false); setSuccessMsg("");
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0D1B2A 0%, #1A2E42 60%, #1E3A50 100%)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
    }}>
      <div className="fade-in" style={{ width: "100%", maxWidth: 480 }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <LogoCircle size={72} shadow={true} />
          <h1 className="serif" style={{ color: "#C9A84C", fontSize: 30, fontWeight: 600, marginTop: 14 }}>
            Vakeel AI
          </h1>
          <p style={{ color: "#64748B", fontSize: 13, marginTop: 4 }}>Advocate Registration</p>
        </div>

        <div style={{
          background: "#FAF7F2", borderRadius: 16, padding: 36,
          boxShadow: "0 24px 80px rgba(0,0,0,0.4)",
        }}>

          <div className="fade-in">
            <h2 style={{ fontSize: 19, fontWeight: 600, marginBottom: 4 }}>Create your account</h2>
            <p style={{ color: "#6B6560", fontSize: 13, marginBottom: 22 }}>Advocate access only</p>

            {/* Success message */}
            {successMsg && (
              <div style={{
                background: "#E8F5E9", border: "1px solid #A5D6A7",
                borderRadius: 8, padding: "10px 14px", marginBottom: 14,
                fontSize: 13, color: "#2E7D32", fontWeight: 500,
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <Spinner size={14} /> {successMsg}
              </div>
            )}

            <ErrBox msg={err} />

            {/* Full Name */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: "#6B6560", display: "block", marginBottom: 5 }}>
                Full Name
              </label>
              <input
                value={form.fullName} onChange={f("fullName")}
                placeholder="e.g. Adv. Meghana Reddy"
                style={inputStyle}
              />
            </div>

            {/* Enrollment Number */}
            <div style={{ marginBottom: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: "#6B6560", display: "block", marginBottom: 5 }}>
                Bar Enrollment Number
              </label>
              <input
                value={form.enrollment}
                onChange={e => setForm({ ...form, enrollment: e.target.value.toUpperCase() })}
                placeholder="e.g. TS/2018/4521"
                style={inputStyle}
              />
            </div>
            <div style={{ fontSize: 11, color: "#1A5B8C", background: "#1A5B8C11", padding: "6px 10px", borderRadius: 6, marginBottom: 14 }}>
              ℹ Format: STATE/YEAR/NUMBER — e.g. TS/2018/4521 · AP/2020/1234 · MH/2019/8832
            </div>

            {/* Email */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: "#6B6560", display: "block", marginBottom: 5 }}>
                Email Address
              </label>
              <input
                type="email" value={form.email} onChange={f("email")}
                placeholder="your@email.com"
                style={inputStyle}
              />
            </div>

            {/* Password with live checker */}
            <div style={{ marginBottom: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: "#6B6560", display: "block", marginBottom: 5 }}>
                Create Password
              </label>
              <input
                type="password" value={form.password} onChange={f("password")}
                placeholder="Min 8 chars · upper · lower · number · symbol"
                style={inputStyle}
              />
            </div>

            {/* Live password requirements */}
            <PasswordChecker password={form.password} />

            {/* Confirm password */}
            <div style={{ marginBottom: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: "#6B6560", display: "block", marginBottom: 5 }}>
                Confirm Password
              </label>
              <input
                type="password" value={form.confirmPassword} onChange={f("confirmPassword")}
                placeholder="Re-enter your password"
                style={{
                  ...inputStyle,
                  borderColor: form.confirmPassword
                    ? form.password === form.confirmPassword ? "#2D7A4F" : "#B83232"
                    : "#DDD5C8",
                }}
              />
            </div>

            {/* Live match indicator */}
            {form.confirmPassword.length > 0 && (
              <div style={{
                fontSize: 12, marginBottom: 16,
                color: form.password === form.confirmPassword ? "#2D7A4F" : "#B83232",
                fontWeight: 500,
              }}>
                {form.password === form.confirmPassword ? "✓ Passwords match" : "✗ Passwords do not match"}
              </div>
            )}

            <button
              onClick={handleSignUp}
              disabled={loading}
              style={{
                width: "100%", padding: "13px",
                background: loading ? "#DDD5C8" : "#C9A84C",
                border: "none", borderRadius: 8,
                fontSize: 14, fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                color: "#0D1B2A",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              }}
            >
              {loading
                ? <><Spinner size={18} /> Creating account...</>
                : "Create Account"
              }
            </button>

            <p style={{ textAlign: "center", color: "#6B6560", fontSize: 13, marginTop: 18 }}>
              Already have an account?{" "}
              <button
                onClick={onBack}
                style={{ background: "none", border: "none", color: "#C9A84C", cursor: "pointer", fontWeight: 600, fontSize: 13 }}
              >
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

