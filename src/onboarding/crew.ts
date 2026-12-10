// The "crew": partners (any number), best friends, friends, and companion creatures.
import type { CrewMember, Profile } from "./types";
import { norm } from "./extract";

export const MAX_CREW = 10;

const PARTNER_RX = /\b(partner|girlfriend|boyfriend|gf|bf|wife|husband|spouse|fianc[eé]e?|lover|significant other|missus|hubby|wifey|situationship|metamour)\b/i;
const ANIMAL_RX = /\b(turkey|dog|cat|pup|puppy|kitten|parrot|bird|lizard|gecko|snake|bunny|rabbit|hamster|ferret|goat|chicken|duck|pig|alpaca|llama|turtle|frog)\b/i;

export const isPartner = (r: string) => PARTNER_RX.test(r) && !/\bbest friend\b/i.test(r);
export const isAnimal = (r: string) => ANIMAL_RX.test(r);
export const isTurkey = (r: string) => /turkey/i.test(r);

/** Short label for captions: "your girlfriend", "your best friend". */
export const who = (m: CrewMember) => (m.name ? m.name : `your ${m.role.toLowerCase().replace(/^my\s+/, "")}`);

/** Crew as stored, or derived from older profiles that only had `partner: true`. */
export function crewOf(p: Profile): CrewMember[] {
  if (p.family.crew?.length) return p.family.crew.slice(0, MAX_CREW);
  return p.family.partner ? [{ role: "partner" }] : [];
}

export function setCrew(p: Profile, crew: CrewMember[]) {
  const clean = crew
    .filter((m) => m && typeof m.role === "string" && m.role.trim())
    .map((m) => ({ role: m.role.trim().slice(0, 32), ...(m.name ? { name: String(m.name).slice(0, 20) } : {}) }))
    .slice(0, MAX_CREW);
  p.family.crew = clean;
  p.family.partner = clean.some((m) => isPartner(m.role));
}

const NUM: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, couple: 2, few: 3 };
const n = (w: string) => Number(w) || NUM[w] || 1;
const singular = (w: string) =>
  w.replace(/wives$/, "wife").replace(/ves$/, "f").replace(/ies$/, "y").replace(/s$/, "");

/** Offline (no-AI) crew extraction. Typos like "girlfiend" are tolerated. */
export function extractCrew(text: string): CrewMember[] {
  let t = norm(text)
    .replace(/girlf\w*nd/g, "girlfriend").replace(/boyf\w*nd/g, "boyfriend")
    .replace(/best ?(?:friend|frend|freind|fiend)/g, "best friend").replace(/\bbff\b/g, "best friend");
  const crew: CrewMember[] = [];
  const add = (role: string, count = 1) => { for (let i = 0; i < count && crew.length < MAX_CREW; i++) crew.push({ role }); };
  const numRx = "(\\d+|a|an|one|two|three|four|five|six|seven|eight|couple of|couple|few)";

  // Counted partners: "5 partners", "two girlfriends", "3 wives"
  const counted = [...t.matchAll(new RegExp(`${numRx}\\s+(partners?|girlfriends?|boyfriends?|wives|wife|husbands?|lovers?)`, "g"))];
  for (const m of counted) add(singular(m[2]), n(m[1].replace(" of", "")));
  t = t.replace(new RegExp(`${numRx}\\s+(partners?|girlfriends?|boyfriends?|wives|wife|husbands?|lovers?)`, "g"), " ");

  for (const role of ["girlfriend", "boyfriend", "wife", "husband", "fiance", "fiancee", "partner"]) {
    if (new RegExp(`\\b${role}\\b`).test(t)) add(role === "fiancee" ? "fiancée" : role);
  }
  if (/\b(married|spouse|missus)\b/.test(t) && !crew.some((m) => isPartner(m.role))) add("wife");
  if (/\b(poly|polyamorous|polycule|throuple)\b/.test(t)) {
    const have = crew.filter((m) => isPartner(m.role)).length;
    add("partner", Math.max(0, (/\bthrouple\b/.test(t) ? 2 : 2) - have));
  }

  // Best friends, then friends (not girlfriend/boyfriend/best friend)
  const bf = t.match(new RegExp(`${numRx}\\s+best friends`));
  if (bf) add("best friend", n(bf[1].replace(" of", "")));
  else add("best friend", (t.match(/\bbest friend\b/g) ?? []).length);
  t = t.replace(/best friends?/g, " ");
  const fr = t.match(new RegExp(`${numRx}\\s+friends\\b`));
  if (fr) add("friend", n(fr[1].replace(" of", "")));
  else {
    const rest = t.replace(/(girl|boy)friends?/g, " ");
    const k = (rest.match(/(^|[^a-z])friends?\b/g) ?? []).length;
    add("friend", k || (/roommate|always around/.test(rest) ? 1 : 0));
  }
  if (/\bsteve\b/.test(t)) crew.push({ role: "friend", name: "Steve" });

  // Companion creatures with a job title
  const esa = t.match(/emotional support (\w+)/);
  if (esa) add(`emotional support ${esa[1]}`);
  else if (/\bturkey\b/.test(t)) add("emotional support turkey");

  return crew.slice(0, MAX_CREW);
}

export function crewSummary(p: Profile): string {
  const crew = crewOf(p);
  const groups = new Map<string, number>();
  for (const m of crew) {
    const k = isPartner(m.role) ? "partner" : m.role.toLowerCase();
    groups.set(k, (groups.get(k) ?? 0) + 1);
  }
  const parts = [...groups].map(([k, c]) => (c > 1 ? `${c} ${k.endsWith("y") && !k.endsWith("ey") ? k.slice(0, -1) + "ies" : k + "s"}` : `1 ${k}`));
  if (p.family.kids) parts.push(`${p.family.kids} kid${p.family.kids > 1 ? "s" : ""}`);
  return parts.join(" · ");
}
