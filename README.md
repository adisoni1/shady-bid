# hagglr.ai 🦄

Fake "agentic deal engine" startup. A prank, not a real company. Every partner is made up.

## Run
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static output in dist/ (deploy to Vercel/Netlify/etc.)
```

## Structure
- `src/pages/Landing.tsx`: hero, stats, how-it-works, partners, access form, FAQ
- `src/components/AccessForm.tsx`: the quirky beta form (zodiac, MBTI, vibe, spirit company…)
- `src/lib/waitlist.ts`: stores submissions in localStorage for now. **Swap in a real backend here** to actually see your friend's answers.
- `src/data/partners.ts`: fictional partners (Hotel Delight, OYOYO Rooms, Turnip, …)
- `src/pages/PartnerPage.tsx`: `/partners/:slug`
- `src/pages/ComingSoon.tsx`: `/deals`, `/auctions`, 404 (placeholders for the next phase)
- `src/pages/Admin.tsx`: hidden `/admin` page that dumps submissions (same browser only)
- Theme: CSS variables at the top of `src/index.css` (turquoise)
