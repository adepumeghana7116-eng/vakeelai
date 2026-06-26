// ─── Supabase Config ──────────────────────────────────────────────────────────
// Get these from: https://supabase.com/dashboard → Your Project → Settings → API
export const SUPABASE_URL = "https://hqihbqchrunmkishpdll.supabase.co";
export const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhxaWhicWNocnVubWtpc2hwZGxsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIyNzg0NzIsImV4cCI6MjA5Nzg1NDQ3Mn0.JOTY-e6jpVB5N7jzTBlyKND6NHrvsdR0-1UHtjI7nTM";

const headers = (token) => ({
  "Content-Type": "application/json",
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${token || SUPABASE_ANON_KEY}`,
});

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const supabaseAuth = {

  // Step 1: Register — Supabase sends OTP email automatically
  signUp: async ({ email, password, options }) => {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          data: options?.data || {},
        }),
      });
      
      let data = null;
      let text = null;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        text = await res.text();
      }

      if (!res.ok) {
        const msg = data?.msg || data?.message || data?.error_description || text || "Sign up failed";
        return { data: null, error: { message: msg } };
      }
      return { data, error: null };
    } catch (e) {
      console.error("Supabase Auth signUp error:", e);
      return { data: null, error: { message: `Network error: ${e.message || "Failed to connect to Supabase."}` } };
    }
  },

  // Step 2: Verify the OTP Supabase emailed
  // type must be "signup" for email OTP confirmation
  verifyOtp: async ({ email, token }) => {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/verify`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          token: token.trim(),
          type: "signup",  // Corrected to "signup" for email confirmation
        }),
      });
      
      let data = null;
      let text = null;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        text = await res.text();
      }

      if (!res.ok) {
        const msg = data?.msg || data?.message || data?.error_description || text || "Invalid OTP";
        return { data: null, error: { message: msg } };
      }
      return { data, error: null };
    } catch (e) {
      console.error("Supabase Auth verifyOtp error:", e);
      return { data: null, error: { message: `Network error: ${e.message || "Failed to verify OTP."}` } };
    }
  },

  // Sign in with email + password
  signInWithPassword: async ({ email, password }) => {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      
      let data = null;
      let text = null;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        text = await res.text();
      }

      if (!res.ok) {
        const msg = data?.msg || data?.message || data?.error_description || text || "Invalid email or password";
        return { data: null, error: { message: msg } };
      }
      return { data, error: null };
    } catch (e) {
      console.error("Supabase Auth signInWithPassword error:", e);
      return { data: null, error: { message: `Network error: ${e.message || "Failed to sign in."}` } };
    }
  },

  // Sign out
  signOut: async (token) => {
    try {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: "POST",
        headers: headers(token),
      });
    } catch (e) { /* silent */ }
  },

  // Update user metadata (name, enrollment, avatar)
  updateUser: async (token, updates) => {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        method: "PUT",
        headers: headers(token),
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) return { data: null, error: { message: data.msg || "Update failed" } };
      return { data, error: null };
    } catch (e) {
      return { data: null, error: { message: "Network error." } };
    }
  },

  // Get current user from token
  getUser: async (token) => {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        headers: headers(token),
      });
      const data = await res.json();
      if (!res.ok) return { data: null, error: data };
      return { data, error: null };
    } catch (e) {
      return { data: null, error: { message: "Network error." } };
    }
  },
};

// ─── Database ─────────────────────────────────────────────────────────────────
export const db = {
  cases: {
    getAll: async (token) => {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/cases?select=*&order=created_at.desc`, {
        headers: headers(token),
      });
      const data = await res.json();
      return res.ok ? data : [];
    },
    insert: async (token, payload) => {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/cases`, {
        method: "POST",
        headers: { ...headers(token), Prefer: "return=representation" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      return { data: res.ok ? data : null, error: res.ok ? null : data };
    },
  },
  hearings: {
    getAll: async (token) => {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/hearings?select=*&order=date.asc`, {
        headers: headers(token),
      });
      const data = await res.json();
      return res.ok ? data : [];
    },
    insert: async (token, payload) => {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/hearings`, {
        method: "POST",
        headers: { ...headers(token), Prefer: "return=representation" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      return { data: res.ok ? data : null, error: res.ok ? null : data };
    },
  },
  clients: {
    getAll: async (token) => {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/clients?select=*&order=created_at.desc`, {
        headers: headers(token),
      });
      const data = await res.json();
      return res.ok ? data : [];
    },
    insert: async (token, payload) => {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/clients`, {
        method: "POST",
        headers: { ...headers(token), Prefer: "return=representation" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      return { data: res.ok ? data : null, error: res.ok ? null : data };
    },
  },
};
