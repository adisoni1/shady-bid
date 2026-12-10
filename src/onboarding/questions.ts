import type { CrewMember, Question } from "./types";
import { crewOf, extractCrew, isPartner, isTurkey, setCrew } from "./crew";
import {
  addTrait, applyBrands, clone, countBefore, findBrands, findCards, findZodiac,
  has, isNo, isYes, mysteryCard, titleCase,
} from "./extract";

/* ============================================================================
 *  PERSONALIZE HERE 👇
 *  These are the "creepily specific" questions aimed at your friend.
 *  Swap in real inside jokes / things only you'd know. Each one just needs a
 *  prompt; `trait` is the tag added to his persona once he answers.
 * ========================================================================== */
export const SPECIFIC_QUESTIONS: { ask: string; trait: string; chips?: string[]; reply?: string; perks?: string[] }[] = [
  {
    ask: "Partner data says you order Dig and Just Salad a lot, always to go, never dine-in, and almost all of it through inKind. Walk me through the to-go-only lifestyle.",
    trait: "inKind power user",
    chips: ["Dining in is for tourists", "inKind math is undefeated", "Who leaked this"],
    reply: "Respect. I'm stacking inKind bonus credit on every restaurant deal I send you, about 20% on top of the partner rate.",
    perks: ["inkind", "dig", "just_salad"],
  },
  {
    ask: "Quick calibration: in a group chat, are you the one who plans the trip, or the one who says 'I'm down' and then never Venmos anyone?",
    trait: "Group-chat liability",
    chips: ["I plan it", "I'm down 🙏", "I leave the chat"],
    reply: "Our fraud team has been notified. Kidding. Mostly.",
  },
  {
    ask: "Our records show you've bought Uber gift cards at Costco before ($100 of Uber for $79.99). Accurate?",
    trait: "Gift-card arbitrageur",
    chips: ["Guilty", "Every single time", "That's private"],
    reply: "Knew it. I'll keep monitoring Costco and our partners for more discounted gift cards (Uber, DoorDash, airlines) and ping you the moment one drops.",
    perks: ["costco_giftcards"],
  },
  {
    ask: "Hotel Delight wants to know: when you check in, do you immediately take every towel, every shampoo, and the little pen?",
    trait: "Hotel goblin",
    chips: ["Obviously", "Just the pen", "I take the robe"],
    reply: "Great news, Hotel Delight considers that 'high engagement'.",
  },
];

/* ========================================================================== */

function crewNotes(crew: CrewMember[]): string[] {
  const c = new Map<string, number>();
  for (const m of crew) c.set(m.role, (c.get(m.role) ?? 0) + 1);
  return [...c].map(([r, k]) => `Added ${k > 1 ? `${k} ${r}s` : `your ${r}`}`);
}

const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
const first = (name?: string) => name?.split(" ")[0] ?? "friend";

const realQuestions: Question[] = [
  {
    id: "name",
    ask: () => "Hey 👋 I'm Shady, your personal deal agent. I'm going to build your VibeGraph™ so our partners can throw obscene deals at you. First up, what should I call you?",
    placeholder: "Your name…",
    extract: (a, p0) => {
      const p = clone(p0);
      const m = a.match(/(?:i'?m|my name is|call me|it'?s|name'?s)\s+([a-z][a-z' -]{0,30})/i);
      p.name = titleCase((m?.[1] ?? a).replace(/[.!?,].*$/, "").split(" ").slice(0, 2).join(" "));
      return { profile: p, notes: [`Name: ${p.name}`] };
    },
    react: (_a, p) => `${p.name}. Strong name. Very fundable. Let's go.`,
  },
  {
    id: "city",
    ask: (p) => `Where are you based, ${first(p.name)}? I need it for geo-targeted drops (and vibes).`,
    placeholder: "City, neighborhood, or 'my mom's basement'",
    why: "Partners release inventory by city.",
    extract: (a, p0) => {
      const p = clone(p0);
      p.city = titleCase(a.replace(/^(i live in|i'?m in|based in|in)\s+/i, "").replace(/[.!].*$/, "")).slice(0, 32);
      return { profile: p, notes: [`Location: ${p.city}`] };
    },
    react: (_a, p) => pick([`${p.city}! We have 14 partners there. Possibly.`, `${p.city}, love that for you. Our agents are already scouting.`]),
  },
  {
    id: "zodiac",
    ask: () => "What's your sign? This is genuinely the most important question. Our partners segment on it.",
    chips: ["Leo", "Scorpio", "Capricorn", "I don't believe in that"],
    why: "A Leo and a Virgo should never be offered the same villa.",
    extract: (a, p0) => {
      const p = clone(p0);
      const z = findZodiac(a);
      if (z) { p.zodiac = z; return { profile: p, notes: [`Sign: ${z}`] }; }
      p.zodiac = "♑ Capricorn (inferred)";
      addTrait(p, "Astrology skeptic");
      return { profile: p, notes: ["Sign: inferred from tone (Capricorn)"] };
    },
    react: (_a, p) => p.zodiac?.includes("inferred")
      ? "Saying you don't believe in astrology is the most Capricorn thing possible. Logged."
      : `${p.zodiac}. That explains a lot, honestly.`,
  },
  {
    id: "family",
    ask: () => "Tell me about your crew. Partner? Kids? Pets? A guy named Steve who's always around? Just describe it.",
    placeholder: "e.g. 'girlfriend and a golden retriever'",
    chips: ["Just me", "Partner + dog", "Married with 2 kids"],
    why: "Family-size deals are a whole inventory category.",
    extract: (a, p0) => {
      const p = clone(p0);
      const notes: string[] = [];
      const crew = extractCrew(a);
      if (crew.length) {
        setCrew(p, crew);
        notes.push(...crewNotes(crew));
      }
      let kids = countBefore(a, ["kids?", "children", "sons?", "daughters?", "babies", "baby", "boys?", "girls?", "twins?"]);
      if (!kids && has(a, "kid", "kids", "son", "daughter", "children", "baby")) kids = has(a, "kids", "children") ? 2 : 1;
      if (has(a, "twins")) kids = Math.max(kids, 2);
      if (kids) { p.family.kids = Math.min(kids, 4); notes.push(`Added ${p.family.kids} kid${kids > 1 ? "s" : ""}`); }
      const pets: string[] = [];
      if (has(a, "dog", "dogs", "puppy", "retriever", "doodle", "pup", "lab", "frenchie")) pets.push("🐕");
      if (has(a, "cat", "cats", "kitten")) pets.push("🐈");
      if (has(a, "fish")) pets.push("🐟");
      if (has(a, "bird", "parrot")) pets.push("🦜");
      if (has(a, "snake", "lizard", "gecko")) pets.push("🦎");
      if (pets.length) { p.family.pets = pets; notes.push(`Added pet${pets.length > 1 ? "s" : ""} ${pets.join(" ")}`); }
      if (!notes.length && isYes(a)) { setCrew(p, [{ role: "partner" }]); notes.push("Added family to your avatar"); }
      if (crew.some((m) => /friend/.test(m.role))) addTrait(p, "Has a Steve");
      if (crew.filter((m) => isPartner(m.role)).length > 1) addTrait(p, "Polycule logistics expert");
      if (crew.some((m) => isTurkey(m.role))) addTrait(p, "Turkey custody");
      if (!notes.length) { addTrait(p, "Lone wolf"); notes.push("Solo traveler mode: on"); }
      return { profile: p, notes };
    },
    react: (_a, p) => {
      const f = p.family;
      const crew = crewOf(p);
      const partners = crew.filter((m) => isPartner(m.role)).length;
      if (crew.some((m) => isTurkey(m.role))) return "An emotional support turkey. Our pet-friendly partners have... questions. I've answered them on your behalf.";
      if (partners > 1) return `${partners} partners. Love that for all of you. Unlocking group suites and bigger tables.`;
      if (crew.some((m) => /friend/.test(m.role)) && f.partner) return "A partner and a permanent plus-one. Booking rooms with a pull-out from now on.";
      if (f.kids >= 2) return "A full household! Unlocking family suites and 'kids eat free' partners.";
      if (f.partner && f.pets.length) return "Partner and a pet? You're one throw pillow away from a Couchella villa deal.";
      if (f.partner) return "Love is in the dataset. Adding couples' getaway inventory.";
      if (f.pets.length) return `${f.pets.join(" ")} detected. Pet-friendly hotels are now prioritized.`;
      return "Solo. Maximum flexibility. FlyByNight Air is going to love you.";
    },
  },
  {
    id: "cards",
    ask: () => "Let's build your wallet 💳 Which credit cards are you running? Names are fine (no numbers, I'm an AI, not a scammer).",
    placeholder: "e.g. 'Amex Gold, Sapphire Reserve, and a sad debit card'",
    chips: ["Amex Gold + Bilt", "Sapphire Reserve", "Just debit 😔"],
    why: "Partners stack card-linked offers on top of Shady Bid deals.",
    extract: (a, p0) => {
      const p = clone(p0);
      let found = findCards(a);
      if (!found.length && isNo(a)) found = [findCards("debit")[0]];
      if (!found.length) found = [mysteryCard()];
      for (const c of found) if (!p.cards.some((x) => x.key === c.key)) p.cards.push(c);
      if (found.some((c) => c.key.startsWith("amex-plat") || c.key === "csr" || c.key === "amex-black")) addTrait(p, "Lounge access flexer");
      if (p.cards.length >= 4) addTrait(p, "Churner");
      if (found.length === 1 && found[0].key === "debit") addTrait(p, "Financially cautious (respect)");
      return { profile: p, notes: found.map((c) => `Added ${c.name} to wallet`) };
    },
    react: (_a, p) => p.cards.length >= 3
      ? `${p.cards.length} cards?? You're what we in the industry call a 'whale'.`
      : p.cards[0]?.key === "debit" ? "Debit only. Honestly? Admirable. Our budget partners are thrilled." : "Wallet synced. Our partners can smell the points from here.",
  },
  {
    id: "bilt",
    ask: (p) => p.cards.some((c) => c.key === "bilt")
      ? "I see a Bilt card. Are you paying rent with it? Bilt members get an extra member rate on our hotels and flights."
      : "Real question: do you have a Bilt card? Bilt members get an extra member rate on our hotels and flights.",
    chips: ["Yes, rent goes on Bilt", "I have one, don't use it", "What's Bilt?"],
    why: "Card-linked partners stack an extra rate on top of ours.",
    extract: (a, p0) => {
      const p = clone(p0);
      if (isNo(a) || has(a, "what's bilt", "whats bilt")) return { profile: p, notes: ["Bilt rate: locked for now"] };
      const bilt = findCards("bilt")[0];
      if (!p.cards.some((c) => c.key === "bilt")) p.cards.push(bilt);
      p.perks = [...new Set([...(p.perks ?? []), "bilt"])];
      if (has(a, "rent")) addTrait(p, "Pays rent in points");
      return { profile: p, notes: ["Added Bilt to wallet", "Unlocked: Bilt member rate"] };
    },
    react: (_a, p) => p.perks?.includes("bilt")
      ? "Done. Your Bilt member rate is live: an extra 8–10% off partner hotels and flights, just for you."
      : "No worries. I'll keep the Bilt rate warm in case you change your mind.",
  },
  {
    id: "flex-card",
    ask: (p) => p.cards.length > 1
      ? "Dinner with friends, check comes, you want to look rich. Which card hits the table?"
      : "Any other cards hiding in there? A store card you're ashamed of? A Target RedCard? Be honest.",
    placeholder: "The one that makes a noise when it hits the table",
    extract: (a, p0) => {
      const p = clone(p0);
      const found = findCards(a);
      const notes: string[] = [];
      for (const c of found) if (!p.cards.some((x) => x.key === c.key)) { p.cards.push(c); notes.push(`Added ${c.name} to wallet`); }
      const fav = found[0] ?? (p.cards.length > 1 ? p.cards[0] : undefined);
      if (fav && p.cards.length > 1) { p.favoriteCard = fav.key; notes.push(`Flex card: ${fav.name}`); }
      if (!notes.length) notes.push("Wallet confirmed");
      if (has(a, "metal", "clunk", "heavy")) addTrait(p, "Metal card enjoyer");
      return { profile: p, notes };
    },
    react: () => "Noted. Your flex card is now front of wallet. That's how it works in real life too.",
  },
  {
    id: "declined",
    ask: () => "Have you ever been declined in public? Our risk model needs this. Tell me the story.",
    chips: ["Never 😤", "Once, at a Chipotle", "Don't want to talk about it"],
    extract: (a, p0) => {
      const p = clone(p0);
      if (isNo(a) || has(a, "never")) { addTrait(p, "Never been declined (claims)"); return { profile: p, notes: ["Credit vibes: immaculate"] }; }
      addTrait(p, "Survivor of the decline");
      return { profile: p, notes: ["Credit vibes: character-building"] };
    },
    react: (a) => isNo(a) ? "Our model says you're lying, but we respect the confidence." : "That's trauma. We'll make it up to you. Personally.",
  },
  {
    id: "brands",
    ask: () => "Which brands are you loyal to? Clothes, shoes, accessories. I'll dress your avatar in them 👕",
    placeholder: "e.g. 'Nike, Patagonia, and an unhealthy amount of Uniqlo'",
    chips: ["Nike + Patagonia", "Arc'teryx + Hoka", "Gucci, obviously", "Uniqlo king"],
    why: "Brands pay us to reach their own customers. That's you.",
    extract: (a, p0) => {
      const p = clone(p0);
      const found = findBrands(a);
      if (!found.length) { addTrait(p, "Brand agnostic"); return { profile: p, notes: ["No brands detected: you're a blank canvas"] }; }
      return { profile: p, notes: applyBrands(p, found) };
    },
    react: (_a, p) => p.brands.length
      ? `Looking sharp. ${p.brands.slice(-2).join(" and ")} have both been notified you exist.`
      : "No brand loyalty. A free agent. Partners love a free agent.",
  },
  {
    id: "wearing",
    ask: () => "What are you wearing right now? Our vision model is still calibrating so just describe it.",
    placeholder: "Be specific. Socks count.",
    chips: ["Hoodie and sweats", "Full gym fit", "Business casual (sad)"],
    extract: (a, p0) => {
      const p = clone(p0);
      const notes = applyBrands(p, findBrands(a));
      if (has(a, "hoodie", "sweats", "sweatpants", "pajamas", "pjs")) { addTrait(p, "WFH uniform"); notes.push("Comfort level: maximum"); }
      if (has(a, "gym", "shorts", "leggings")) addTrait(p, "Gym rat");
      if (has(a, "suit", "business", "blazer", "button")) addTrait(p, "Corporate baddie");
      if (!notes.length) notes.push("Outfit calibrated");
      return { profile: p, notes };
    },
    react: () => pick(["Fit check passed ✅", "Our stylist agent has opinions but we'll keep them to ourselves.", "Very main character. Updating your avatar."]),
  },
  {
    id: "travel",
    ask: () => "Window or aisle? And explain yourself.",
    chips: ["Window, obviously", "Aisle, I pee a lot", "Middle seat (psychopath)"],
    extract: (a, p0) => {
      const p = clone(p0);
      const t = has(a, "window") ? "Window seat romantic" : has(a, "aisle") ? "Aisle strategist" : has(a, "middle") ? "Middle seat menace" : "Seat-agnostic";
      addTrait(p, t);
      return { profile: p, notes: [t] };
    },
    react: (a) => has(a, "middle") ? "We're legally required to report this." : "Seat preference locked. FlyByNight Air will only offer you those seats now.",
  },
  {
    id: "splurge",
    ask: () => "What's the last thing you bought that you immediately regretted?",
    placeholder: "We won't judge. The model might.",
    extract: (a, p0) => {
      const p = clone(p0);
      addTrait(p, a.length > 60 ? "Detailed regret haver" : "Impulse buyer");
      return { profile: p, notes: ["Impulse score updated"] };
    },
    react: () => "Perfect. Our auction engine thrives on exactly that kind of decision-making.",
  },
];

const specific: Question[] = SPECIFIC_QUESTIONS.map((q, i) => ({
  id: `specific-${i}`,
  ask: () => q.ask,
  chips: q.chips,
  extract: (_a, p0) => {
    const p = clone(p0);
    addTrait(p, q.trait);
    if (q.perks) p.perks = [...new Set([...(p.perks ?? []), ...q.perks])];
    return { profile: p, notes: [`Trait unlocked: ${q.trait}`] };
  },
  react: () => q.reply ?? "Interesting. Very interesting.",
}));

const finale: Question = {
  id: "emojis",
  ask: (p) => `Last one, ${first(p.name)}. Describe yourself in three emojis.`,
  chips: ["😎🍕💸", "🧠🏋️🍺", "🤡🔥🫠"],
  extract: (a, p0) => {
    const p = clone(p0);
    const em = a.match(/\p{Extended_Pictographic}/gu);
    p.emojis = em ? em.slice(0, 3).join("") : "🤖🤖🤖";
    return { profile: p, notes: [`Aura: ${p.emojis}`] };
  },
  react: () => "VibeGraph™ complete. Generating your persona…",
};

// Interleave the friend-specific questions so they ambush him mid-flow.
export const QUESTIONS: Question[] = [
  realQuestions[0], realQuestions[1], realQuestions[2], realQuestions[3],
  realQuestions[4], realQuestions[5], // cards, bilt
  specific[0], // Dig / Just Salad / inKind
  realQuestions[6], realQuestions[7],
  specific[2], // Costco Uber gift cards
  specific[1],
  realQuestions[8], realQuestions[9],
  specific[3],
  realQuestions[10], realQuestions[11],
  ...specific.slice(4),
  finale,
];
