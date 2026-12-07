# EXIT roadmap

- [x] Add isolated UF 1–UF 8 documentation at /user-flow, preserving existing pages.

- [x] Fix preview build (missing pages referenced by menu)
- [ ] Investor shell layout (sidebar, header, simulated-event ticker)
- [x] Landing page: Informasi dasar, Cara Kerja, Fitur Utama, FAQ, About Us, Kebijakan Privasi
- [x] Auth-only Login redesign and three-stage Register presentation using existing prototype actions (real account/password service remains unavailable)
- [x] Verify auth completion on desktop and 360–390px phones: document consent, demo OTP, identity upload, camera capture/stop and fallback, registration success, saved profile, and return to dashboard (password checking remains simulated)
- [ ] Overview-only reference redesign, read-only derived data, charts, search, and empty states
- [ ] Marketplace (Figma layout, filters, profile matching, favorites)
- [ ] AI goal-based recommendations (investor describes goals → model recommends offers with explanations)
- [ ] Profile & Settings, Help & Support
- [ ] Investment detail (tabs, risk analysis, compatibility, take-over request)
- [x] Register (3 steps), demo OTP, session-only identity photos, terms-reading consent, and prototype password-recovery notice
- [x] Portfolio (list + position detail)
- [x] My Offers (create wizard)
- [x] My Requests, Negotiations
- [x] Activity History (search, category/status/date filters, details, CSV export)
- [x] Our Partners
- [x] Apply investor-only ivory/gold color tokens, collapsible light sidebar, and read-only Partners directory; verify desktop/mobile presentation without running test suites.
  - Verified through prototype login: sidebar collapse/reload persistence and tooltips, mobile drawer/navigation, six partners, search/reset/SCF filter, detail dialog, existing building image, 4/2/1-column layouts at 1440/977/768/390/360px, and reduced motion; no horizontal overflow or page errors.
