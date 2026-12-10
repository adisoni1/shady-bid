// The wallet's card catalog: ~45 of the most common US cards, styled after how they look in real life
// (colour, metal vs plastic, pattern). Drawn in CSS: no logos or card art are copied.
import type { CardFinish, CardPattern, WalletCard } from "./types";

type Def = {
  key: string;
  match: string[]; // lowercase phrases; more specific cards come first
  issuer: string;
  name: string;
  gradient: [string, string];
  ink: string;
  network: "VISA" | "MC" | "AMEX" | "DISC" | "STORE" | "DEBIT";
  finish?: CardFinish;
  pattern?: CardPattern;
  accent?: string;
};

const D = (
  key: string, match: string[], issuer: string, name: string, gradient: [string, string], ink: string,
  network: Def["network"], finish: CardFinish = "plastic", pattern: CardPattern = "none", accent?: string,
): Def => ({ key, match, issuer, name, gradient, ink, network, finish, pattern, accent });

// Order matters: specific names before generic ones ("amex gold" before "amex", "venture x" before "venture").
const CATALOG: Def[] = [
  // ---- American Express
  D("amex-black", ["centurion", "black card", "amex black"], "American Express", "Centurion", ["#2b2b2b", "#050505"], "#d6d6d6", "AMEX", "metal", "brushed"),
  D("amex-bizplat", ["business platinum", "biz plat", "amex business plat"], "American Express", "Business Platinum", ["#eceef0", "#8f949a"], "#2b2f33", "AMEX", "metal", "grid"),
  D("amex-delta-reserve", ["delta reserve", "delta skymiles reserve"], "American Express", "Delta SkyMiles Reserve", ["#5c6168", "#1c1f23"], "#f1f1f1", "AMEX", "metal", "lines", "#c8102e"),
  D("amex-delta-plat", ["delta platinum", "delta skymiles platinum"], "American Express", "Delta SkyMiles Platinum", ["#e2e4e7", "#8e959c"], "#1f2a44", "AMEX", "metal", "lines", "#c8102e"),
  D("amex-delta-gold", ["delta gold", "delta card", "delta skymiles", "delta amex"], "American Express", "Delta SkyMiles Gold", ["#e8cf8e", "#a6823a"], "#2b2410", "AMEX", "plastic", "lines", "#c8102e"),
  D("amex-hilton-aspire", ["hilton aspire", "aspire"], "American Express", "Hilton Honors Aspire", ["#39496a", "#111a2c"], "#e8edf6", "AMEX", "metal", "waves"),
  D("amex-hilton", ["hilton surpass", "hilton honors", "hilton card", "hilton"], "American Express", "Hilton Honors Surpass", ["#9fb4d4", "#405c8a"], "#fff", "AMEX", "plastic", "waves"),
  D("amex-marriott-brilliant", ["bonvoy brilliant", "marriott brilliant"], "American Express", "Marriott Bonvoy Brilliant", ["#5a5c62", "#232428"], "#f0e6dc", "AMEX", "metal", "brushed", "#ff8c5a"),
  D("amex-plat", ["amex platinum", "platinum card", "amex plat", "plat card", "the platinum", "plat"], "American Express", "Platinum Card", ["#f4f5f6", "#a3a8ae"], "#2b2f33", "AMEX", "metal", "grid"),
  D("amex-rosegold", ["rose gold"], "American Express", "Gold Card · Rose Gold", ["#f7d7cb", "#c58b7b"], "#4a2620", "AMEX", "metal", "brushed"),
  D("amex-gold", ["amex gold", "gold card", "american express gold"], "American Express", "Gold Card", ["#f6dc95", "#bf9437"], "#3a2a00", "AMEX", "metal", "brushed"),
  D("amex-green", ["amex green", "green card"], "American Express", "Green Card", ["#c3dfb9", "#5d8c66"], "#173020", "AMEX", "plastic", "grid"),
  D("amex-bcp", ["blue cash preferred", "bcp"], "American Express", "Blue Cash Preferred", ["#78aefc", "#2557cc"], "#fff", "AMEX", "plastic", "waves"),
  D("amex-bce", ["blue cash everyday", "bce"], "American Express", "Blue Cash Everyday", ["#c4e2ff", "#6aa6e8"], "#0d2a4d", "AMEX", "plastic", "waves"),
  D("amex", ["amex blue", "blue card"], "American Express", "Blue Card", ["#5aa9ff", "#1d5fbf"], "#fff", "AMEX", "plastic", "waves"),

  // ---- Chase
  D("csr", ["sapphire reserve", "csr", "reserve card"], "Chase", "Sapphire Reserve", ["#26385f", "#08122b"], "#dfe8ff", "VISA", "metal", "brushed"),
  D("csp", ["sapphire preferred", "csp", "sapphire"], "Chase", "Sapphire Preferred", ["#5285e6", "#163a8d"], "#fff", "VISA", "metal", "brushed"),
  D("freedom-flex", ["freedom flex", "cff"], "Chase", "Freedom Flex", ["#2f6fd8", "#0a1d47"], "#fff", "MC", "plastic", "arc"),
  D("freedom", ["freedom unlimited", "cfu", "chase freedom", "freedom"], "Chase", "Freedom Unlimited", ["#6ab9ff", "#1a5fc0"], "#fff", "VISA", "plastic", "arc"),
  D("ink-preferred", ["ink preferred", "ink business preferred"], "Chase", "Ink Business Preferred", ["#2c313a", "#0d1015"], "#e6e9ee", "VISA", "metal", "brushed"),
  D("ink", ["ink cash", "ink unlimited", "chase ink", "ink business"], "Chase", "Ink Business Cash", ["#4f82d4", "#1c3d84"], "#fff", "VISA", "plastic", "arc"),
  D("united-club", ["united club"], "Chase", "United Club Infinite", ["#2d3036", "#0b0c0e"], "#dfe6f2", "VISA", "metal", "lines", "#5aa0ff"),
  D("united", ["united explorer", "united quest", "united card", "united mileageplus", "united"], "Chase", "United Explorer", ["#3065b8", "#0f2c5e"], "#fff", "VISA", "plastic", "lines", "#8cc1ff"),
  D("southwest", ["southwest", "rapid rewards"], "Chase", "Southwest Rapid Rewards", ["#3550b8", "#1b2b72"], "#fff", "VISA", "plastic", "stripes", "#f9b612"),
  D("prime-visa", ["prime visa", "amazon prime", "amazon card", "amazon visa", "amazon"], "Chase", "Prime Visa", ["#26323f", "#0e151d"], "#fff", "VISA", "plastic", "lines", "#ff9900"),
  D("marriott-boundless", ["bonvoy boundless", "marriott boundless", "marriott", "bonvoy"], "Chase", "Marriott Bonvoy Boundless", ["#3c4047", "#15171b"], "#f2e7dc", "VISA", "plastic", "brushed", "#ff8c5a"),
  D("hyatt", ["world of hyatt", "hyatt"], "Chase", "World of Hyatt", ["#2e4d7c", "#112341"], "#e6eefc", "VISA", "plastic", "waves"),
  D("ihg", ["ihg"], "Chase", "IHG One Rewards Premier", ["#2c2f35", "#101215"], "#e8e8e8", "MC", "metal", "lines", "#2ab673"),

  // ---- Capital One
  D("venturex", ["venture x", "venturex", "vx"], "Capital One", "Venture X", ["#3d434c", "#111317"], "#eef0f3", "VISA", "metal", "brushed"),
  D("venture", ["venture"], "Capital One", "Venture Rewards", ["#2e4d7a", "#112645"], "#fff", "VISA", "plastic", "glow"),
  D("savor", ["savorone", "savor one", "savor"], "Capital One", "Savor", ["#d58448", "#7a3518"], "#fff", "MC", "metal", "brushed"),
  D("capone", ["quicksilver"], "Capital One", "Quicksilver", ["#dfe3e8", "#88919b"], "#15181c", "MC", "metal", "brushed"),

  // ---- Citi
  D("citi-strata", ["strata premier", "strata elite", "citi strata", "citi premier", "strata"], "Citi", "Strata Premier", ["#24344f", "#0b1322"], "#e4ecfa", "MC", "metal", "brushed"),
  D("citi-custom", ["custom cash", "citi custom"], "Citi", "Custom Cash", ["#a8e2e5", "#3a96a2"], "#06343a", "MC", "plastic", "dots"),
  D("citi-aa", ["aadvantage", "american airlines", "citi aa", "aa card"], "Citi", "AAdvantage Platinum Select", ["#e8eaed", "#9aa1a9"], "#1d2633", "MC", "plastic", "stripes", "#c8102e"),
  D("costco", ["costco anywhere", "costco visa", "costco card", "costco citi", "costco"], "Citi", "Costco Anywhere Visa", ["#f3f4f6", "#c5cad0"], "#0a4f9c", "VISA", "plastic", "stripes", "#e31837"),
  D("citi", ["double cash", "citi double"], "Citi", "Double Cash", ["#86d4ff", "#1b75bc"], "#fff", "MC", "plastic", "glow"),

  // ---- Everyone else
  D("apple", ["apple card", "titanium card", "apple"], "Apple", "Apple Card", ["#ffffff", "#e3e3e6"], "#1b1b1d", "MC", "metal", "none"),
  D("bilt", ["bilt"], "Bilt", "Bilt Mastercard", ["#262626", "#060606"], "#f2f2f2", "MC", "metal", "lines"),
  D("discover", ["discover it", "discover"], "Discover", "Discover it", ["#ffa04a", "#e0531a"], "#fff", "DISC", "plastic", "waves"),
  D("wf-autograph", ["autograph journey", "autograph", "wells fargo autograph"], "Wells Fargo", "Autograph", ["#30303a", "#101014"], "#ffcd41", "VISA", "plastic", "glow", "#d71e28"),
  D("wf", ["active cash"], "Wells Fargo", "Active Cash", ["#d71e28", "#860c12"], "#ffcd41", "VISA", "plastic", "glow"),
  D("bofa-premium", ["premium rewards", "bofa premium"], "Bank of America", "Premium Rewards", ["#1e3160", "#0a1430"], "#e9eefc", "VISA", "metal", "brushed", "#e31837"),
  D("alaska", ["alaska airlines", "alaska", "atmos"], "Bank of America", "Alaska Airlines Visa", ["#14456f", "#0a2340"], "#e4f3ff", "VISA", "plastic", "waves", "#53c2e8"),
  D("bofa", ["customized cash", "travel rewards"], "Bank of America", "Customized Cash", ["#e31837", "#6e0a1a"], "#fff", "VISA", "plastic", "lines", "#012169"),
  D("usb", ["altitude reserve", "altitude connect", "altitude"], "U.S. Bank", "Altitude Reserve", ["#2b3038", "#0c0e11"], "#e3e7ec", "VISA", "metal", "brushed", "#d52b1e"),
  D("rh", ["robinhood gold", "robinhood"], "Robinhood", "Robinhood Gold", ["#f1d47c", "#a7821c"], "#1a1405", "VISA", "metal", "brushed"),
  D("x1", ["x1 card", "x1"], "X1", "X1 Card", ["#3a3a3c", "#0d0d0e"], "#f5f5f5", "VISA", "metal", "lines"),
  D("paypal", ["paypal"], "PayPal", "PayPal Cashback", ["#0f64dc", "#062a63"], "#fff", "MC", "plastic", "glow"),
  D("venmo", ["venmo"], "Venmo", "Venmo Credit Card", ["#4aa3db", "#1f6fa8"], "#fff", "VISA", "plastic", "dots"),
  D("target", ["target card", "redcard", "target circle", "target"], "Target", "Target Circle Card", ["#e42828", "#9e0000"], "#fff", "STORE", "plastic", "glow"),
  D("revolut", ["revolut"], "Revolut", "Revolut Metal", ["#6c7bff", "#1b1f5a"], "#fff", "VISA", "metal", "glow"),
  D("monzo", ["monzo"], "Monzo", "Monzo", ["#ff6b5b", "#e0423a"], "#fff", "MC", "plastic", "none"),
  D("chime", ["chime"], "Chime", "Chime Credit Builder", ["#2ee69a", "#0a9c5e"], "#04210f", "VISA", "plastic", "none"),
  D("debit", ["debit"], "Your Bank", "Debit (humble)", ["#9aa5a3", "#5b6664"], "#fff", "DEBIT", "plastic", "none"),
];

export const CARD_CATALOG = CATALOG;

const toCard = (d: Def): WalletCard => ({
  key: d.key, name: d.name, issuer: d.issuer, gradient: d.gradient, ink: d.ink, network: d.network,
  finish: d.finish, pattern: d.pattern, accent: d.accent,
});

const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "'");
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const rx = (w: string) => new RegExp(`(^|[^a-z])${esc(w)}([^a-z]|$)`, "i");

/** Bare issuer names: only used when no specific card from that issuer was mentioned. */
const LOOSE: Record<string, string[]> = {
  amex: ["amex", "american express"],
  citi: ["citi", "citibank"],
  capone: ["capital one", "cap one", "capone"],
  wf: ["wells fargo"],
  bofa: ["bank of america", "bofa", "boa"],
  usb: ["us bank", "u.s. bank"],
  freedom: ["chase"],
};

/** Finds every catalog card mentioned in free text. The longest phrase wins and is consumed, so "amex gold" doesn't also add "amex". */
export function findCards(s: string): WalletCard[] {
  let t = norm(s);
  const out: WalletCard[] = [];
  for (const d of CATALOG) {
    const hit = [...d.match].sort((a, b) => b.length - a.length).find((m) => rx(m).test(t));
    if (hit && !out.some((c) => c.key === d.key)) {
      out.push(toCard(d));
      t = t.replace(new RegExp(esc(hit), "gi"), " ");
    }
  }
  for (const [key, words] of Object.entries(LOOSE)) {
    const d = CATALOG.find((x) => x.key === key)!;
    if (out.some((c) => c.issuer === d.issuer)) continue;
    if (words.some((w) => rx(w).test(t))) out.push(toCard(d));
  }
  return out;
}

/** Restyle a card saved before the catalog existed (older personas in localStorage). */
export function styleCard(c: WalletCard): WalletCard {
  if (c.issuer) return c;
  const d = CATALOG.find((x) => x.key === c.key);
  return d ? { ...toCard(d), name: c.name } : c;
}

export const mysteryCard = (): WalletCard => ({
  key: "mystery", name: "Mystery Card", issuer: "Unknown Issuer", gradient: ["#14CFC4", "#0B8F88"], ink: "#0B0F10", network: "???", finish: "plastic", pattern: "dots",
});
