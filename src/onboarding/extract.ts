import type { OutfitPiece, Profile, Slot } from "./types";

export const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "'");
const rx = (word: string) => new RegExp(`(^|[^a-z])${word}([^a-z]|$)`, "i");
/** Edit distance <= 1 (insert/delete/substitute), for typo tolerance on longer words. */
function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else if (a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; } // swapped letters
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}
const fuzzy = (s: string, w: string) =>
  w.length >= 5 && !w.includes(" ") && norm(s).split(/[^a-z']+/).some((t) => t.length >= 4 && near(t, w));
export const has = (s: string, ...words: string[]) => words.some((w) => rx(w).test(norm(s)) || fuzzy(s, w));

export const isYes = (s: string) => has(s, "yes", "yeah", "yep", "ya", "yup", "sure", "of course", "definitely", "obviously", "absolutely");
export const isNo = (s: string) => has(s, "no", "nope", "nah", "never", "none", "not really");

const NUM_WORDS: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, couple: 2 };
export function countBefore(s: string, nouns: string[]): number {
  const t = norm(s);
  for (const n of nouns) {
    const m = t.match(new RegExp(`(\\d+|a|an|one|two|three|four|five|six|couple of|couple)\\s+(?:little\\s+|young\\s+|small\\s+)?${n}(?![a-z])`));
    if (m) return Number(m[1]) || NUM_WORDS[m[1].replace(" of", "")] || 1;
  }
  return 0;
}

export const titleCase = (s: string) =>
  s.trim().replace(/\s+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const clone = (p: Profile): Profile => structuredClone(p);

export function addTrait(p: Profile, t: string) {
  if (!p.traits.includes(t)) p.traits.push(t);
}

// ---------- Zodiac ----------
export const ZODIAC: [string, string][] = [
  ["aries", "♈ Aries"], ["taurus", "♉ Taurus"], ["gemini", "♊ Gemini"], ["cancer", "♋ Cancer"],
  ["leo", "♌ Leo"], ["virgo", "♍ Virgo"], ["libra", "♎ Libra"], ["scorpio", "♏ Scorpio"],
  ["sagittarius", "♐ Sagittarius"], ["capricorn", "♑ Capricorn"], ["aquarius", "♒ Aquarius"], ["pisces", "♓ Pisces"],
];
export const findZodiac = (s: string) => ZODIAC.find(([k]) => has(s, k))?.[1];

// ---------- Credit cards: see cards.ts ----------
export { findCards, mysteryCard } from "./cards";

// ---------- Brands -> outfit ----------
type BrandDef = { match: string[]; slot: Slot; piece: OutfitPiece; trait?: string };
const B = (brand: string, slot: Slot, color: string, ink: string, extra: Partial<BrandDef> & { label?: string; kind?: OutfitPiece["kind"] } = {}): BrandDef => ({
  match: extra.match ?? [brand.toLowerCase()],
  slot,
  piece: { brand, label: extra.label ?? brand.toUpperCase(), color, ink, kind: extra.kind },
  trait: extra.trait,
});

const BRANDS: BrandDef[] = [
  B("Nike", "shoes", "#111", "#fff", { label: "✓", trait: "Just does it" }),
  B("Jordan", "shoes", "#c8102e", "#fff", { match: ["jordan", "jordans"], label: "J", trait: "Sneakerhead" }),
  B("Adidas", "top", "#111", "#fff", { label: "≡ ADIDAS" }),
  B("New Balance", "shoes", "#9ea3a8", "#c8102e", { match: ["new balance", "nb"], label: "N", trait: "Dad-core" }),
  B("Vans", "shoes", "#111", "#fff", { label: "VANS" }),
  B("Converse", "shoes", "#f2f0e6", "#111", { label: "★" }),
  B("Crocs", "shoes", "#3cb44b", "#fff", { label: "◉", trait: "Bold choices" }),
  B("Yeezy", "shoes", "#c9b79c", "#333", { label: "Y" }),
  B("Allbirds", "shoes", "#cfcac2", "#333", { label: "~", trait: "Tech bro" }),
  B("On", "shoes", "#f4f4f4", "#111", { match: ["on cloud", "on running", "oncloud"], label: "On" }),
  B("Hoka", "shoes", "#2f6bff", "#fff", { label: "HOKA" }),
  B("Patagonia", "top", "#1f4e79", "#fff", { label: "PATAGONIA", trait: "Finance vest energy" }),
  B("The North Face", "top", "#222", "#fff", { match: ["north face", "tnf"], label: "TNF" }),
  B("Arc'teryx", "top", "#2b2b2b", "#bfe9e4", { match: ["arcteryx", "arc'teryx", "arc teryx", "arcs"], label: "ARC'TERYX", trait: "Gorpcore" }),
  B("Lululemon", "top", "#d22030", "#fff", { match: ["lululemon", "lulu"], label: "Ω" }),
  B("Supreme", "hat", "#e2231a", "#fff", { label: "Supreme", trait: "Hypebeast" }),
  B("Gucci", "top", "#0c5b3a", "#e8c66a", { label: "GG", trait: "Expensive taste" }),
  B("Louis Vuitton", "accessory", "#6b4a2b", "#e3c48a", { match: ["louis vuitton", "lv"], label: "LV", kind: "bag", trait: "Expensive taste" }),
  B("Prada", "accessory", "#111", "#fff", { label: "PRADA", kind: "bag" }),
  B("Balenciaga", "top", "#111", "#fff", { label: "BALENCIAGA", trait: "Fashion risk-taker" }),
  B("Rolex", "accessory", "#c9a646", "#0b3d2e", { label: "R", kind: "watch", trait: "Watch guy" }),
  B("Apple", "accessory", "#ffffff", "#111", { match: ["apple", "airpods"], label: "", kind: "chain", trait: "Ecosystem-locked" }),
  B("Ray-Ban", "accessory", "#111", "#fff", { match: ["ray-ban", "rayban", "ray ban"], label: "RB", kind: "glasses" }),
  B("Oakley", "accessory", "#ff6a00", "#fff", { match: ["oakley", "oakleys"], label: "O", kind: "glasses", trait: "Dad at a BBQ" }),
  B("Ralph Lauren", "top", "#1a2a5a", "#fff", { match: ["ralph lauren", "polo"], label: "🐎", trait: "Old money aspirant" }),
  B("Lacoste", "top", "#f4f4f4", "#1c7c3c", { label: "🐊" }),
  B("Uniqlo", "top", "#e60012", "#fff", { label: "UNIQLO", trait: "Practical king" }),
  B("Zara", "top", "#222", "#fff", { label: "ZARA" }),
  B("H&M", "top", "#cc071e", "#fff", { match: ["h&m", "h and m"], label: "H&M" }),
  B("Champion", "top", "#9aa0a6", "#1f3a93", { label: "C" }),
  B("Carhartt", "top", "#b5843e", "#111", { label: "CARHARTT", trait: "Workwear fit" }),
  B("Levi's", "bottoms", "#2a4d80", "#c8102e", { match: ["levis", "levi's", "levi"], label: "LEVI'S" }),
  B("Dickies", "bottoms", "#5b5b4f", "#fff", { label: "DICKIES" }),
  B("New Era", "hat", "#0b2240", "#fff", { match: ["new era", "yankees", "dodgers"], label: "NY" }),
  B("Stüssy", "hat", "#111", "#fff", { match: ["stussy", "stüssy"], label: "Stüssy" }),
  B("Kith", "hat", "#f2f0e6", "#111", { label: "KITH" }),
  B("Gymshark", "top", "#2d2d2d", "#fff", { label: "GYMSHARK", trait: "Gym rat" }),
];

export function findBrands(s: string): BrandDef[] {
  const t = norm(s);
  return BRANDS.filter((b) => b.match.some((m) => rx(m).test(t)));
}

export function applyBrands(p: Profile, found: BrandDef[]): string[] {
  const notes: string[] = [];
  for (const b of found) {
    if (!p.brands.includes(b.piece.brand)) p.brands.push(b.piece.brand);
    p.outfit[b.slot] = b.piece;
    notes.push(`Dressed you in ${b.piece.brand}`);
    if (b.trait) addTrait(p, b.trait);
  }
  return notes;
}
