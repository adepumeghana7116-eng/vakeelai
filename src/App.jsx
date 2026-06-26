import { useState } from "react";
import { globalCss } from "./lib/config.js";
import { supabaseAuth } from "./lib/supabase.js";

// Pages
import HomePage    from "./pages/HomePage.jsx";
import SignUpPage  from "./pages/SignUpPage.jsx";
import SignInPage  from "./pages/SignInPage.jsx";
import Dashboard   from "./pages/Dashboard.jsx";
import CaseFiles   from "./pages/CaseFiles.jsx";
import AIAnalyser  from "./pages/AIAnalyser.jsx";
import Hearings    from "./pages/Hearings.jsx";
import Clients     from "./pages/Clients.jsx";

// Components
import Sidebar       from "./components/Sidebar.jsx";
import ProfileModal  from "./components/ProfileModal.jsx";

export default function App() {
  // ── Routing ──────────────────────────────────────────────────────────────────
  const [page, setPage] = useState("home"); // "home" | "signup" | "signin" | "app"

  // ── Auth state ───────────────────────────────────────────────────────────────
  const [user, setUser] = useState(null);
  // user shape: { name, email, enrollment, token, userId, avatar }

  // ── App state ────────────────────────────────────────────────────────────────
  const [active, setActive] = useState("dashboard");
  const [analyserCase, setAnalyserCase] = useState(null);
  const [cases, setCases] = useState([]);
  const [hearings, setHearings] = useState([]);
  const [showProfile, setShowProfile] = useState(false);

  // ── Handlers ─────────────────────────────────────────────────────────────────
  const handleSetActive = (p) => {
    setActive(p);
    if (p !== "analyser") setAnalyserCase(null);
  };

  const handleAuthSuccess = (u) => {
    setUser(u);
    setPage("app");
    setActive("dashboard");
  };

  const handleLogout = async () => {
    if (user?.token) await supabaseAuth.signOut(user.token);
    setUser(null);
    setCases([]);
    setHearings([]);
    setPage("home");
  };

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{globalCss}</style>

      {page === "home" && (
        <HomePage
          onSignIn={() => setPage("signin")}
          onSignUp={() => setPage("signup")}
        />
      )}

      {page === "signup" && (
        <SignUpPage
          onBack={() => setPage("signin")}
          onSuccess={handleAuthSuccess}
        />
      )}

      {page === "signin" && (
        <SignInPage
          onBack={() => setPage("home")}
          onSuccess={handleAuthSuccess}
          onSignUp={() => setPage("signup")}
        />
      )}

      {page === "app" && user && (
        <div style={{ display: "flex" }}>
          <Sidebar
            active={active}
            setActive={handleSetActive}
            user={user}
            onLogout={handleLogout}
            onProfileOpen={() => setShowProfile(true)}
          />

          <main style={{ marginLeft: 220, padding: "32px 36px", minHeight: "100vh", background: "#F5F0E8", flex: 1 }}>
            {active === "dashboard" && (
              <Dashboard
                setActive={handleSetActive}
                cases={cases}
                hearings={hearings}
                user={user}
              />
            )}
            {active === "cases" && (
              <CaseFiles
                setActive={handleSetActive}
                setAnalyserCase={setAnalyserCase}
                cases={cases}
                onAddCase={(c) => setCases((prev) => [...prev, c])}
              />
            )}
            {active === "analyser" && (
              <AIAnalyser preloadedCase={analyserCase} />
            )}
            {active === "hearings" && (
              <Hearings
                hearings={hearings}
                onAddHearing={(h) => setHearings((prev) => [...prev, h])}
              />
            )}
            {active === "clients" && <Clients />}
          </main>

          {showProfile && (
            <ProfileModal
              user={user}
              onClose={() => setShowProfile(false)}
              onUpdate={(updated) => setUser(updated)}
            />
          )}
        </div>
      )}
    </>
  );
}
