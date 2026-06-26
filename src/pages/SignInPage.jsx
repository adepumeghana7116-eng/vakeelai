import { useState } from "react";
import { LogoCircle, Input, GoldBtn, ErrBox, Spinner } from "../components/UI.jsx";
import { theme } from "../lib/config.js";
import { supabaseAuth } from "../lib/supabase.js";

export default function SignInPage({ onBack, onSuccess, onSignUp }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const handleLogin = async () => {
    setErr("");
    if (!email.trim()) { setErr("Please enter your email address"); return; }
    if (!password) { setErr("Please enter your password"); return; }

    setLoading(true);
    const { data, error } = await supabaseAuth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (error) {
      setErr(error.message || "Invalid email or password. Please try again.");
      return;
    }

    const meta = data?.user?.user_metadata || {};
    onSuccess({
      name: meta.full_name || email.split("@")[0],
      email: data.user.email,
      enrollment: meta.enrollment_number || "",
      token: data.access_token,
      userId: data.user.id,
      avatar: meta.avatar_url || null,
    });
  };

  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(135deg, #0D1B2A 0%, #1A2E42 60%, #1E3A50 100%)`, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div className="fade-in" style={{ width: "100%", maxWidth: 440 }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <LogoCircle size={84} shadow={true} />
          <h1 className="serif" style={{ color: theme.gold, fontSize: 32, fontWeight: 600, marginTop: 16, letterSpacing: 1 }}>Vakeel AI</h1>
          <p style={{ color: "#64748B", fontSize: 13, marginTop: 4 }}>Legal Intelligence Platform · Hyderabad</p>
        </div>

        <div style={{ background: theme.paper, borderRadius: 16, padding: 36, boxShadow: "0 24px 80px rgba(0,0,0,0.4)" }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Welcome back</h2>
          <p style={{ color: theme.muted, fontSize: 13, marginBottom: 24 }}>Sign in to your advocate workspace</p>

          <ErrBox msg={err} />

          <Input
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
          />

          <GoldBtn onClick={handleLogin} disabled={loading} fullWidth>
            {loading ? <><Spinner size={18} /> Signing in...</> : "Sign In"}
          </GoldBtn>

          <p style={{ textAlign: "center", color: theme.muted, fontSize: 13, marginTop: 20 }}>
            New to Vakeel AI?{" "}
            <button onClick={onSignUp} style={{ background: "none", border: "none", color: theme.gold, cursor: "pointer", fontWeight: 600, fontSize: 13 }}>
              Create account
            </button>
          </p>
        </div>

        <p style={{ textAlign: "center", marginTop: 20 }}>
          <button onClick={onBack} style={{ background: "none", border: "none", color: "#64748B", fontSize: 12, cursor: "pointer" }}>
            ← Back to home
          </button>
        </p>
      </div>
    </div>
  );
}
