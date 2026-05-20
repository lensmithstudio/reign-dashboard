# Reign AI Dashboard

Next.js 14 dashboard for Reign AI platform.

## Deploy to Vercel

1. Create GitHub repo: `lensmithstudio/reign-dashboard`
2. Push code:
```bash
git remote add origin https://github.com/lensmithstudio/reign-dashboard.git
git branch -M main
git push -u origin main
```

3. Import in Vercel from GitHub
4. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`: https://acrtyqhvuudhrfoevxos.supabase.co
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: [anon key]
   - `NEXT_PUBLIC_API_URL`: https://reignai-backend-clean.vercel.app

## Local Development

```bash
npm install
npm run dev
```
