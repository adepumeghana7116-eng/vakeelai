import { useState, useRef } from "react";
import { Input, GoldBtn, ErrBox, SuccessBox, Spinner } from "./UI.jsx";
import { theme } from "../lib/config.js";
import { supabaseAuth } from "../lib/supabase.js";

export default function ProfileModal({ user, onClose, onUpdate }) {
  const [form, setForm] = useState({
    name: user.name || "",
    enrollment: user.enrollment || "",
    email: user.email || "",
  });
  const [avatar, setAvatar] = useState(user.avatar || null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [err, setErr] = useState("");
  const fileRef = useRef();

  const handleAvatarChange = (file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setErr("Image must be under 2MB"); return; }
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setLoading(true); setErr(""); setSuccess("");
    const { error } = await supabaseAuth.updateUser(user.token, {
      data: {
        full_name: form.name.trim(),
        enrollment_number: form.enrollment.trim().toUpperCase(),
        avatar_url: avatar,
      },
    });
    setLoading(false);
    if (error) { setErr(error.message || "Failed to update profile."); return; }
    onUpdate({ ...user, name: form.name.trim(), enrollment: form.enrollment.trim().toUpperCase(), avatar });
    setSuccess("Profile updated successfully!");
    setTimeout(onClose, 1400);
  };

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
      onClick={onClose}
    >
      <div
        className="fade-in"
        style={{ background: theme.paper, borderRadius: 16, padding: 32, width: "100%", maxWidth: 440, boxShadow: "0 24px 80px rgba(0,0,0,0.4)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 600 }}>Edit Profile</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: theme.muted }}>✕</button>
        </div>

        {/* Avatar upload */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ position: "relative", display: "inline-block" }}>
            <div style={{
              width: 90, height: 90, borderRadius: "50%", overflow: "hidden",
              border: `3px solid ${theme.gold}`, background: theme.navy,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {avatar
                ? <img src={avatar} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : <span style={{ fontSize: 32, color: theme.gold, fontWeight: 700 }}>{form.name.charAt(0) || "A"}</span>
              }
            </div>
            <button onClick={() => fileRef.current.click()} style={{
              position: "absolute", bottom: 0, right: 0, width: 28, height: 28,
              borderRadius: "50%", background: theme.gold, border: `2px solid ${theme.paper}`,
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
            }}>
              📷
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={(e) => handleAvatarChange(e.target.files[0])} style={{ display: "none" }} />
          <p style={{ fontSize: 11, color: theme.muted, marginTop: 8 }}>Click 📷 to upload your photo (max 2MB)</p>
          {avatar && (
            <button onClick={() => setAvatar(null)} style={{ background: "none", border: "none", color: theme.danger, fontSize: 11, cursor: "pointer", marginTop: 4 }}>
              Remove photo
            </button>
          )}
        </div>

        <ErrBox msg={err} />
        <SuccessBox msg={success} />

        <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" />
        <Input
          label="Bar Enrollment Number"
          value={form.enrollment}
          onChange={(e) => setForm({ ...form, enrollment: e.target.value })}
          placeholder="e.g. TS/2018/4521"
          hint="Format: STATE/YEAR/NUMBER"
        />
        <Input label="Email" value={form.email} disabled />

        <div style={{ display: "flex", gap: 10 }}>
          <GoldBtn onClick={handleSave} disabled={loading} fullWidth>
            {loading ? <><Spinner size={16} /> Saving...</> : "Save Changes"}
          </GoldBtn>
          <GoldBtn onClick={onClose} secondary>Cancel</GoldBtn>
        </div>
      </div>
    </div>
  );
}
