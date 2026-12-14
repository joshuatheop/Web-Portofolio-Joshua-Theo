# Joshua Theo Pasqualito — Portfolio

Personal portfolio website built with React, TypeScript, Tailwind CSS, Framer Motion, and Supabase (Database, Auth, and Storage).

## Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Supabase credentials:
   ```env
   VITE_SUPABASE_URL="https://your-project-ref.supabase.co"
   VITE_SUPABASE_PUBLISHABLE_KEY="sb_publishable_your_key"
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start local development server on port 3000
- `npm run build` — Build production bundle
- `npm run lint` — Run TypeScript type check
