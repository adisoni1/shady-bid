export type Slot = "top" | "bottoms" | "shoes" | "hat" | "accessory";

export type OutfitPiece = {
  brand: string;
  label: string; // text printed on the item
  color: string;
  ink: string; // text color
  kind?: "glasses" | "watch" | "bag" | "chain";
};

export type CardFinish = "metal" | "plastic" | "matte";
export type CardPattern = "none" | "brushed" | "lines" | "waves" | "arc" | "grid" | "dots" | "stripes" | "glow";

export type WalletCard = {
  key: string;
  name: string;
  gradient: [string, string];
  ink: string;
  network: string; // VISA | MC | AMEX | DISC | STORE | DEBIT | CARD | ???
  issuer?: string;
  finish?: CardFinish;
  pattern?: CardPattern;
  accent?: string;
};

/** Anyone (or anything) in his life who shows up in the avatar's world. */
export type CrewMember = { role: string; name?: string };

export type Profile = {
  name?: string;
  city?: string;
  zodiac?: string;
  traits: string[];
  family: { partner: boolean; kids: number; pets: string[]; crew?: CrewMember[] };
  cards: WalletCard[];
  favoriteCard?: string;
  outfit: Partial<Record<Slot, OutfitPiece>>;
  brands: string[];
  emojis?: string;
  /** Personal discount unlocks: bilt, inkind, costco_giftcards, dig, just_salad */
  perks?: string[];
  answers: Record<string, string>;
};

export const emptyProfile = (): Profile => ({
  traits: [],
  family: { partner: false, kids: 0, pets: [] },
  cards: [],
  outfit: {},
  brands: [],
  answers: {},
});

/** What a question's extractor returns: the new profile + human-readable "insights" shown in the chat. */
export type Extraction = { profile: Profile; notes: string[] };

export type Question = {
  id: string;
  /** Agent's prompt. Can use the profile so far (e.g. the name). */
  ask: (p: Profile) => string;
  placeholder?: string;
  chips?: string[];
  /** Short "why we ask" line, for the fake-legit feel. */
  why?: string;
  extract: (answer: string, p: Profile) => Extraction;
  /** Agent's reaction after extraction. */
  react: (answer: string, p: Profile, notes: string[]) => string;
};
