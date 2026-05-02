# Expense Tracker 101

A Next.js expense tracker for a small team, backed by Supabase auth and database tables. Team members can sign up, add expenses, review all spending, approve or flag entries, view monthly charts, and export filtered expenses to CSV.

## Tech Stack

- Next.js 16 App Router
- React 19
- Supabase Auth, Postgres, and Row Level Security
- Recharts
- Tailwind CSS 4
- TypeScript

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.local.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. In Supabase, open the SQL editor and run `supabase-schema.sql`.

4. Start the app:

```bash
npm run dev
```

5. Open `http://localhost:3000`.

## Production Checks

Run these before pushing:

```bash
npm run lint
npm run build
```

## Deploying to Vercel

1. Push this project to GitHub.
2. Import the repository in Vercel.
3. Add these environment variables in Vercel Project Settings:

```bash
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
```

4. Deploy. Vercel will run the Next.js build automatically.

## Notes

- `.env.local` is intentionally ignored by Git.
- `supabase-schema.sql` includes the required profiles and expenses tables, auth trigger, and RLS policies.
- New expenses start as `pending`; authenticated team members can review and update status.
