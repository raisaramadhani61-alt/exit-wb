# Exit Wb

Use the uploaded EXIT design images as the primary visual references for the entire application.

The first reference represents the overall visual identity and design direction created for EXIT. The Figma screenshots represent the approved page layouts and specific UI components.

Combine both references carefully:

Follow the Figma layout and component arrangement.

Follow the EXIT visual identity from the design reference.

Maintain the original EXIT logo.

Preserve the navy, ivory, and gold color palette.

Do not redesign existing approved pages.

Do not create a new Marketplace layout.

Ensure all pages look like parts of the same professional financial technology platform.

Treat these images as design specifications, not merely inspiration. Prioritize visual fidelity over creative reinterpretation.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://exit-wb.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/9f779c3c-f566-442d-be92-b6684bfc42a8).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

Auth and KYC require a Supabase project. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the local environment before running the app; `VITE_SUPABASE_PUBLISHABLE_KEY` can be used instead of the anon key. Only use the public anon/publishable key in browser code—never expose a service-role key.
