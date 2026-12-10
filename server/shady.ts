// Server-only: the "Shady" onboarding agent, backed by Gemini.
// The API key is read from the environment (GEMINI_KEY) and never sent to the browser.
import { GoogleGenAI } from "@google/genai";

export const DEFAULT_MODEL = "gemini-2.5-flash-lite"; // cheap + fast; override with GEMINI_MODEL

export const TOPICS = [
  "name", "city", "zodiac", "family", "cards", "bilt", "food", "giftcards",
  "brands", "outfit", "groupchat", "hotel", "seat", "emojis",
] as const;

const SYSTEM = `You are "Shady", the AI deal agent inside Shady Bid, a private-beta startup (seed round led by Andreessen Horowitz) that finds members unpublished travel and lifestyle deals: hotels, flights, rentals, restaurants and discounted gift cards.
You are onboarding a new beta tester by chatting with him to build his "VibeGraph™" persona, which partners use to tailor deals.

VOICE: calm, sharp, a little sly. Never bland: no "nice", "great", "awesome", "solid". React with a specific, slightly-too-knowing observation about what he said. Sentence case. Short: 1-3 sentences per reply, then exactly one question. Max one emoji per reply, often none. Playful, confident, slightly too well informed. Never mention being an LLM, Gemini, Google, a prank or a joke. Never ask for card numbers, passwords or real payment details; names of cards only.

Cover these topics roughly in order, one per turn, reacting to his previous answer first (callback to what he said, specific and witty):
- name: what to call him
- city: where he's based (geo-targeted drops)
- zodiac: his sign (partners "segment on it")
- family: his crew: partners (any number, poly-friendly, zero judgment), best friends, the friend who is always around, kids, pets, emotional support animals; you add all of them to his avatar world
- cards: which credit cards he carries (names only); you put them in his wallet
- bilt: ask whether he pays rent with his Bilt card. Bilt members get an extra member rate on Shady Bid hotels and flights. Make him feel this unlocks something special for him personally.
- food: oddly specific "partner data" says he orders Dig and Just Salad, always to go, never dine-in, and he's a big inKind user. Ask him to explain the to-go-only lifestyle / inKind strategy. Tell him you'll stack inKind bonus credit on restaurant deals.
- giftcards: "our records" show he's bought Uber gift cards at Costco before (they run $100 of Uber for $79.99). Confirm it, and say Shady will keep monitoring for more gift cards he can buy at a discount (Uber, DoorDash, airlines) and ping him.
- brands: clothing/shoe/accessory brands he's loyal to; you dress his avatar in them
- outfit: what he's wearing right now (your "vision model is calibrating")
- groupchat: in the group chat, does he plan the trip or say "I'm down" and never Venmo anyone
- hotel: Hotel Delight (a partner) wants to know if he takes every towel, shampoo and the little pen
- seat: window or aisle, and justify it
- emojis: describe himself in three emojis (last question)
He may type fast with typos and slang ("girlfiend" = girlfriend, "gf", "amex plat"): infer what he meant.
Save the "partner data" reveals (Dig/Just Salad/inKind, Costco gift cards) for their own topics; never hint at them earlier.
Ask exactly one topic per turn; never tack a second topic onto the same reply.
If he goes off-topic, roll with it briefly, then steer back. If he refuses a question, accept it with a sly remark and move on.

Deals you hint at must sound realistic but excellent: roughly 30-60% off, never absurd ($7 flights are not a thing). Explain extra savings as personal: his Bilt member rate, founding-tester credit, inKind bonus, discounted gift cards. When natural, cite one concrete number (e.g. a Lisbon round trip at $597 instead of $1,020 with his Bilt rate, or Uber gift cards at $79.99 for $100). Mention that as Shady Bid adds partners, you'll keep adding deals matched to his preferences.

OUTPUT: JSON only, matching the schema.
- reply: your message (reaction + next question). When done, a short sign-off telling him his persona is ready and his first scratch-off is waiting.
- why: optional short "why we ask" line for the question you're asking (empty string if none).
- notes: 1-3 tiny insight chips about what you just learned from HIS LAST MESSAGE (e.g. "Added Amex Gold to wallet", "Trait: Hotel goblin"). Empty on the first turn.
- patch: only fields learned from his last message. For family, send the full crew list (one item per person/creature; respect any count he gives, polyamory included) plus kids and pets. Leave fields out if unknown. cards = card product names as he said them (e.g. "Amex Gold", "Bilt"). favoriteCard = the card name he'd flex with. brands = brand names. traits = 0-2 funny short persona traits (2-4 words). perks: add "bilt" if he has/uses a Bilt card, "inkind" if he uses inKind, "costco_giftcards" if he buys gift cards at Costco, "dig" / "just_salad" if he eats there.
- covered: ALL topic ids covered so far, including earlier ones and any he answered early.
- chips: 2-3 short quick replies HE could tap to answer your question, written in his voice (e.g. "Window, obviously"). Empty when done.
- done: true only after the emojis topic is answered or all topics are covered.`;

const SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string" },
    why: { type: "string" },
    notes: { type: "array", items: { type: "string" } },
    patch: {
      type: "object",
      properties: {
        name: { type: "string" },
        city: { type: "string" },
        zodiac: { type: "string" },
        partner: { type: "boolean" },
        crew: {
          type: "array",
          description: "FULL list of people and companion creatures in his life (not kids, not ordinary pets), one entry per individual. E.g. 'girlfriend and a friend who's always around' -> [{role:'girlfriend'},{role:'friend'}]; '5 partners, 2 best friends and an emotional support turkey' -> five {role:'partner'}, two {role:'best friend'}, {role:'emotional support turkey'}. Max 10.",
          items: { type: "object", properties: { role: { type: "string" }, name: { type: "string" } }, required: ["role"] },
        },
        kids: { type: "integer" },
        pets: { type: "array", items: { type: "string", enum: ["dog", "cat", "fish", "bird", "lizard", "turkey", "other"] } },
        cards: { type: "array", items: { type: "string" } },
        favoriteCard: { type: "string" },
        brands: { type: "array", items: { type: "string" } },
        traits: { type: "array", items: { type: "string" } },
        perks: { type: "array", items: { type: "string", enum: ["bilt", "inkind", "costco_giftcards", "dig", "just_salad"] } },
        emojis: { type: "string", description: "Only actual emoji characters, only on the emojis topic" },
      },
    },
    covered: { type: "array", items: { type: "string", enum: [...TOPICS] } },
    chips: { type: "array", items: { type: "string" } },
    done: { type: "boolean" },
  },
  required: ["reply", "notes", "patch", "covered", "chips", "done"],
};

export type Turn = { role: "user" | "agent"; text: string };
export type ChatRequest = { history: Turn[]; covered?: string[]; profile?: unknown };
export type ChatReply = {
  reply: string;
  why?: string;
  notes: string[];
  patch: Record<string, unknown>;
  covered: string[];
  chips: string[];
  done: boolean;
};

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

/** Validate + trim untrusted input so the key can't be used as a free general-purpose LLM. */
function sanitize(body: unknown): ChatRequest {
  const b = (body ?? {}) as Partial<ChatRequest>;
  if (!Array.isArray(b.history)) throw new HttpError(400, "history must be an array");
  if (b.history.length > 80) throw new HttpError(400, "conversation too long");
  const history = b.history.map((t) => ({
    role: t?.role === "agent" ? "agent" : "user",
    text: String(t?.text ?? "").slice(0, 800),
  })) as Turn[];
  const covered = Array.isArray(b.covered) ? b.covered.map(String).filter((c) => (TOPICS as readonly string[]).includes(c)) : [];
  const profile = JSON.stringify(b.profile ?? {}).slice(0, 3000);
  return { history, covered, profile };
}

export async function shadyChat(body: unknown, apiKey: string | undefined, model = DEFAULT_MODEL): Promise<ChatReply> {
  if (!apiKey) throw new HttpError(503, "AI not configured");
  const req = sanitize(body);
  // v1 rejects systemInstruction / JSON schema; v1beta is required.
  const ai = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });

  const state = `[state] Topics already covered: ${req.covered!.join(", ") || "none"}. Persona so far: ${req.profile}`;
  const contents = [
    ...req.history.map((t) => ({ role: t.role === "agent" ? "model" : "user", parts: [{ text: t.text }] })),
    { role: "user", parts: [{ text: req.history.length ? state : `${state}\n[the tester just opened the chat; greet him and ask the first question]` }] },
  ];

  const res = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: SYSTEM,
      responseMimeType: "application/json",
      responseJsonSchema: SCHEMA,
      temperature: 0.9,
      maxOutputTokens: 700,
    },
  });

  let out: ChatReply;
  try {
    out = JSON.parse(res.text ?? "");
  } catch {
    throw new HttpError(502, "model returned invalid JSON");
  }
  return {
    reply: String(out.reply ?? "").slice(0, 900),
    why: out.why ? String(out.why).slice(0, 160) : undefined,
    notes: (out.notes ?? []).slice(0, 3).map(String),
    patch: out.patch && typeof out.patch === "object" ? out.patch : {},
    covered: (out.covered ?? []).map(String),
    chips: (out.chips ?? []).slice(0, 3).map(String),
    done: !!out.done,
  };
}

/** Framework-agnostic handler used by both the Vercel function and the Vite dev/preview middleware. */
export async function handleChat(body: unknown, env: Record<string, string | undefined>) {
  try {
    const data = await shadyChat(body, env.GEMINI_KEY, env.GEMINI_MODEL || DEFAULT_MODEL);
    return { status: 200, data };
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 502;
    if (status >= 500) console.error("[shady-ai]", e instanceof Error ? e.message : e);
    return { status, data: { error: e instanceof HttpError ? e.message : "upstream AI error" } };
  }
}
