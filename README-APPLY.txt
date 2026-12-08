# EXIT logo fix for Vercel

This patch replaces Lovable-hosted asset metadata URLs with local files served from `/public`.

## Apply
Extract this ZIP into the root of the `exit-wb` repository and allow it to replace:
- `src/components/exit/Logo.tsx`

It adds four logo PNG files under `public/`.

Then run:
```bash
npm run build
git add public/exit-logo-*.png src/components/exit/Logo.tsx
git commit -m "Fix EXIT logo assets for Vercel"
git push origin main
```

Vercel should redeploy automatically after the push.
