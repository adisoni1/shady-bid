# Shady Bid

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
- `src/pages/Deals.tsx` + `src/scratch/`: `/deals`, the Deal of the Day scratch-off (one per day, 15-min claim window). Deal pool in `src/data/dailyDeals.ts`
- `src/pages/Onboarding.tsx` + `src/onboarding/`: AI chat onboarding that builds a live persona (edit `SPECIFIC_QUESTIONS` in `questions.ts`)
- `src/pages/ComingSoon.tsx`: `/auctions`, 404 (placeholders for the next phase)
- `src/pages/Admin.tsx`: hidden `/admin` page that dumps submissions + persona (same browser only)

To reset the scratch-off for testing: `localStorage.removeItem('hagglr.scratch')` in the browser console.
- Theme: brand tokens at the top of `src/index.css` (from the Shady Bid brand guide: ink, white, signal turquoise #14CFC4; Inter Tight, Inter, JetBrains Mono). Logo in `src/components/Logo.tsx`

## AI onboarding (Gemini)

The onboarding chat is a live agent ("Shady") backed by Gemini. The key never reaches the browser:

- `server/shady.ts` holds the prompt, JSON schema and call (`@google/genai`).
- `api/chat.ts` is the Vercel function (`POST /api/chat`); `vite.config.ts` serves the same route in `npm run dev` / `npm run preview`.
- Env vars: `GEMINI_KEY` (required), `GEMINI_MODEL` (optional, default `gemini-2.5-flash-lite`). Locally, put them in `.env.local` (no `VITE_` prefix).
- The model returns `{ reply, notes, patch, covered, chips, done }`; `src/onboarding/ai.ts` maps the patch onto the pre-drawn avatar, wallet and perks. No images are generated.
- No key or an API error: the chat drops back to the scripted keyword engine in `src/onboarding/questions.ts`.

## Deals

Prices are realistic: partner unpublished rate (30–38%) plus personal stacks (Bilt member rate, inKind bonus, Costco gift cards, founding-tester credit), landing at roughly 40–55% off. See `src/data/dailyDeals.ts`.
