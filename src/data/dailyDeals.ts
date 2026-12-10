// Deal-of-the-day pool for the scratch-off. One is picked per calendar day (same for everyone that day).
// Prices are deliberately realistic: a strong unpublished partner rate, then personal discounts stacked on top.
import type { Profile } from "../onboarding/types";

export type PerkKey = "bilt" | "inkind" | "costco_giftcards" | "founding";

export type DailyDeal = {
  partnerSlug: string;
  emoji: string;
  partner: string;
  title: string;
  /** Public price you'd see on the open web. */
  retail: number;
  /** Unpublished partner rate, as a fraction off retail. */
  partnerRate: number;
  /** Which personal stack applies, and how much (fraction of the partner price). */
  stacks: { perk: PerkKey; pct: number }[];
  perk: string;
};

export const DAILY_DEALS: DailyDeal[] = [
  { partnerSlug: "hotel-delight", emoji: "🏨", partner: "Hotel Delight", title: "Corner suite, 2 nights, Fri–Sun", retail: 1140, partnerRate: 0.36, stacks: [{ perk: "bilt", pct: 0.1 }, { perk: "founding", pct: 0.06 }], perk: "Late checkout + breakfast for two" },
  { partnerSlug: "flybynight-air", emoji: "✈️", partner: "FlyByNight Air", title: "JFK ⇄ Lisbon round trip, March", retail: 1020, partnerRate: 0.33, stacks: [{ perk: "bilt", pct: 0.08 }, { perk: "founding", pct: 0.05 }], perk: "Window seat held (we checked your profile)" },
  { partnerSlug: "turnip", emoji: "🚗", partner: "Turnip", title: "Tesla Model Y, 3-day weekend", retail: 480, partnerRate: 0.35, stacks: [{ perk: "bilt", pct: 0.08 }, { perk: "costco_giftcards", pct: 0.05 }], perk: "Unlimited miles, free Supercharging" },
  { partnerSlug: "couchella", emoji: "🛋️", partner: "Couchella", title: "4-bed house w/ pool, 3 nights midweek", retail: 3200, partnerRate: 0.38, stacks: [{ perk: "bilt", pct: 0.08 }, { perk: "founding", pct: 0.05 }], perk: "Bring the whole group chat" },
  { partnerSlug: "sushi-sensei", emoji: "🍣", partner: "Sushi Sensei", title: "14-course omakase for two, 9:45pm", retail: 460, partnerRate: 0.3, stacks: [{ perk: "inkind", pct: 0.2 }, { perk: "founding", pct: 0.05 }], perk: "Paid through inKind, so the bonus credit stacks" },
  { partnerSlug: "oyoyo-rooms", emoji: "🛏️", partner: "OYOYO Rooms", title: "3 nights, design hotel, weeknights", retail: 690, partnerRate: 0.37, stacks: [{ perk: "bilt", pct: 0.1 }, { perk: "founding", pct: 0.05 }], perk: "Free breakfast (actually)" },
];

export const PERK_LABEL: Record<PerkKey, string> = {
  bilt: "Bilt member rate",
  inkind: "inKind bonus credit",
  costco_giftcards: "Paid w/ discounted Uber gift card",
  founding: "Founding tester credit",
};

export type PricedLine = { label: string; amount: number; personal: boolean; locked?: boolean };
export type Priced = { retail: number; final: number; off: number; lines: PricedLine[]; personalSavings: number };

export function hasPerk(p: Profile | null | undefined, perk: PerkKey) {
  if (perk === "founding") return true; // every beta tester
  if (!p) return false;
  if (perk === "bilt") return !!p.perks?.includes("bilt") || p.cards.some((c) => c.key === "bilt");
  return !!p.perks?.includes(perk);
}

/** Partner rate, then each personal perk stacked on the running price. Locked perks are shown but not applied. */
export function priceDeal(d: DailyDeal, p: Profile | null | undefined): Priced {
  let price = Math.round(d.retail * (1 - d.partnerRate));
  const lines: PricedLine[] = [{ label: `${d.partner} unpublished rate`, amount: price - d.retail, personal: false }];
  let personalSavings = 0;
  for (const s of d.stacks) {
    const cut = Math.round(price * s.pct);
    if (hasPerk(p, s.perk)) {
      price -= cut;
      personalSavings += cut;
      lines.push({ label: PERK_LABEL[s.perk], amount: -cut, personal: true });
    } else {
      lines.push({ label: PERK_LABEL[s.perk], amount: -cut, personal: true, locked: true });
    }
  }
  return { retail: d.retail, final: price, off: Math.round((1 - price / d.retail) * 100), lines, personalSavings };
}

export function loadPersona(): Profile | null {
  try { return JSON.parse(localStorage.getItem("hagglr.persona") ?? "null"); } catch { return null; }
}

export function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function dealOfTheDay(d = new Date()): DailyDeal {
  const dayIndex = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86_400_000);
  return DAILY_DEALS[dayIndex % DAILY_DEALS.length];
}
