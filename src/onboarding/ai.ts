// Browser side of the AI chat. Talks to /api/chat (server holds the Gemini key)
// and maps the model's structured "patch" onto the pre-made avatar/wallet assets.
import type { CrewMember, Profile } from "./types";
import { setCrew } from "./crew";
import { addTrait, applyBrands, clone, findBrands, findCards, findZodiac, titleCase } from "./extract";

export type Turn = { role: "user" | "agent"; text: string };
export type AiPatch = {
  name?: string; city?: string; zodiac?: string;
  partner?: boolean; crew?: CrewMember[]; kids?: number; pets?: string[];
  cards?: string[]; favoriteCard?: string; brands?: string[];
  traits?: string[]; perks?: string[]; emojis?: string;
};
export type AiReply = {
  reply: string; why?: string; notes: string[]; patch: AiPatch;
  covered: string[]; chips: string[]; done: boolean;
};

export const TOPIC_COUNT = 14;

export async function askShady(history: Turn[], covered: string[], profile: Profile): Promise<AiReply> {
  const slim = { ...profile, outfit: undefined, cards: profile.cards.map((c) => c.name), answers: undefined };
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ history, covered, profile: slim }),
  });
  if (!res.ok) throw new Error(`shady ${res.status}`);
  const data = (await res.json()) as AiReply;
  if (!data?.reply) throw new Error("empty reply");
  return data;
}

const PET_EMOJI: Record<string, string> = { dog: "🐕", cat: "🐈", fish: "🐟", bird: "🦜", lizard: "🦎", turkey: "🦃", other: "🐾" };

export function applyPatch(p0: Profile, patch: AiPatch = {}): Profile {
  const p = clone(p0);
  if (patch.name) p.name = titleCase(patch.name).slice(0, 30);
  if (patch.city) p.city = titleCase(patch.city).slice(0, 32);
  if (patch.zodiac) p.zodiac = findZodiac(patch.zodiac) ?? patch.zodiac.slice(0, 24);
  if (Array.isArray(patch.crew) && patch.crew.length) setCrew(p, patch.crew);
  else if (patch.partner === true && !p.family.crew?.length) setCrew(p, [{ role: "partner" }]);
  if (typeof patch.kids === "number") p.family.kids = Math.max(0, Math.min(4, Math.round(patch.kids)));
  if (patch.pets?.length) p.family.pets = [...new Set(patch.pets.map((x) => PET_EMOJI[x] ?? "🐾"))].slice(0, 3);
  for (const name of patch.cards ?? []) {
    const known = findCards(name);
    const cards = known.length
      ? known
      : [{ key: `custom-${name.toLowerCase().replace(/\W+/g, "-")}`, name: titleCase(name).slice(0, 22), gradient: ["#14CFC4", "#0B8F88"] as [string, string], ink: "#0B0F10", network: "CARD" }];
    for (const c of cards) if (!p.cards.some((x) => x.key === c.key)) p.cards.push(c);
  }
  if (patch.favoriteCard) {
    const fav = findCards(patch.favoriteCard)[0];
    if (fav) {
      if (!p.cards.some((x) => x.key === fav.key)) p.cards.push(fav);
      p.favoriteCard = fav.key;
    }
  }
  if (patch.brands?.length) applyBrands(p, findBrands(patch.brands.join(", ")));
  for (const t of (patch.traits ?? []).slice(0, 2)) addTrait(p, t.slice(0, 32));
  if (patch.perks?.length) p.perks = [...new Set([...(p.perks ?? []), ...patch.perks])];
  if (p.cards.some((c) => c.key === "bilt")) p.perks = [...new Set([...(p.perks ?? []), "bilt"])];
  if (patch.emojis) p.emojis = ([...patch.emojis.matchAll(/\p{Extended_Pictographic}/gu)].map((m) => m[0]).slice(0, 3).join("")) || p.emojis;
  return p;
}
