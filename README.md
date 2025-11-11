# Success Tutoring — Unified Portal (Feedback + Print) v1.3.1

**What’s fixed in 1.3.1**
- Added `@types/nodemailer`, `@types/papaparse`, `@types/cookie` so Vercel TS builds pass.
- Replaced `@/...` imports with **relative** paths to avoid path‑mapping issues.
- Included `baseUrl` + `paths` in `tsconfig` for convenience.
- Added a minimal `vercel.json` (optional).

## Local
```bash
cp .env.local.example .env.local
npm install
PORT=3000 npm run dev
```

## Vercel
- Select framework: **Next.js** (not “Other”).
- Add environment variables (Production + Preview).
- Deploy.
