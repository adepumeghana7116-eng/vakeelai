# Vakeel AI — Setup Guide

## Folder Structure
```
vakeel-ai/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx              ← React entry point
    ├── App.jsx               ← Root component, routing, state
    ├── assets/
    │   └── logo.js           ← VAI logo as base64 (auto-embedded, no import needed)
    ├── lib/
    │   ├── supabase.js       ← All Supabase auth + DB calls
    │   └── config.js         ← Theme, Gemini key, password rules, nav items
    ├── components/
    │   ├── UI.jsx            ← Shared: LogoCircle, Spinner, Badge, Input, GoldBtn, ErrBox, PasswordStrength
    │   ├── Sidebar.jsx       ← Left navigation sidebar
    │   └── ProfileModal.jsx  ← Profile edit modal (photo upload, name, enrollment)
    └── pages/
        ├── HomePage.jsx      ← Landing page
        ├── SignUpPage.jsx    ← 2-step sign up with OTP
        ├── SignInPage.jsx    ← Sign in
        ├── Dashboard.jsx     ← Main dashboard
        ├── CaseFiles.jsx     ← Case management table
        ├── AIAnalyser.jsx    ← Gemini-powered document analyser
        ├── Hearings.jsx      ← Court hearings tracker
        └── Clients.jsx       ← Client management
```

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open in browser
# http://localhost:5173
```

## Keys Already Configured
- Supabase URL:      https://hqihbqchrunmkishpdll.supabase.co  (in src/lib/supabase.js)
- Supabase Anon Key: set in src/lib/supabase.js
- Gemini API Key:    set in src/lib/config.js

## Supabase Database Setup
Run this SQL in Supabase → SQL Editor:

```sql
create table cases (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  case_no text, title text, client text, court text,
  type text, status text, next_hearing date, sections text[],
  created_at timestamptz default now()
);

create table hearings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  case_no text, date date, time text, court text,
  judge text, notes text,
  created_at timestamptz default now()
);

create table clients (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  name text, phone text, email text, address text, notes text,
  created_at timestamptz default now()
);

alter table cases    enable row level security;
alter table hearings enable row level security;
alter table clients  enable row level security;

create policy "own cases"    on cases    for all using (auth.uid() = user_id);
create policy "own hearings" on hearings for all using (auth.uid() = user_id);
create policy "own clients"  on clients  for all using (auth.uid() = user_id);
```

## Supabase Auth Setup
1. Go to Authentication → Providers → Email → Enable
2. Make sure "Confirm email" is ON (this triggers OTP)
3. Authentication → Settings → disable "Secure email change" (optional for dev)

## Password Requirements
- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (!@#$%...)

## Enrollment Number Format
STATE/YEAR/NUMBER — examples:
- TS/2018/4521
- AP/2020/1234
- MH/2019/8832
