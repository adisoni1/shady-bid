import type { Profile } from "../onboarding/types";
import { hasPerk } from "../data/dailyDeals";
import { Sparkle } from "./Logo";

/** Personal unlocks shown on the persona + deals page. */
export function PersonalPerks({ profile }: { profile: Profile | null }) {
  const name = profile?.name?.split(" ")[0];
  const perks = [
    { on: hasPerk(profile, "founding"), title: "Founding tester credit", body: "5–6% off every stacked deal, for life. First 500 testers only." },
    { on: hasPerk(profile, "bilt"), title: "Bilt member rate", body: "Extra 8–10% off partner hotels and flights, on top of our rate.", off: "Add your Bilt card to unlock" },
    { on: hasPerk(profile, "inkind"), title: "inKind boost", body: "+20% bonus credit at restaurant partners. Dig and Just Salad to-go orders count.", off: "Tell Shady how you order food" },
    { on: hasPerk(profile, "costco_giftcards"), title: "Gift card watch", body: "We track discounted gift cards (like the Costco Uber ones you've bought) and ping you.", off: "Tell Shady about gift cards" },
  ];
  return (
    <div className="perks">
      <p className="eyebrow"><Sparkle size={12} /> {name ? `${name}'s` : "Your"} personal stacks</p>
      {perks.map((p) => (
        <div key={p.title} className={`perk${p.on ? " on" : ""}`}>
          <span className="perk-dot">{p.on ? "✓" : "🔒"}</span>
          <div>
            <b>{p.title}</b>
            <p>{p.on ? p.body : p.off}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

const GIFT_CARDS = [
  { brand: "Uber", deal: "$100 for $79.99", where: "Costco", status: "Bought before", hot: true },
  { brand: "DoorDash", deal: "$100 for $79.99", where: "Costco", status: "Watching restock" },
  { brand: "Uber Eats", deal: "$50 for $42.50", where: "Partner drop", status: "Watching" },
  { brand: "Southwest", deal: "$250 for $214.99", where: "Costco", status: "Watching" },
  { brand: "Dig", deal: "+20% inKind credit", where: "inKind", status: "Active for you", hot: true },
  { brand: "Just Salad", deal: "+20% inKind credit", where: "inKind", status: "Active for you", hot: true },
];

export function GiftCardWatch({ profile }: { profile: Profile | null }) {
  const personal = hasPerk(profile, "costco_giftcards");
  return (
    <div className="card giftwatch">
      <div className="gw-head">
        <div>
          <p className="eyebrow"><span className="pulse-dot live" /> Gift card watch</p>
          <h3>{personal ? "We remember the Costco Uber cards." : "Discounted gift cards, tracked for you."}</h3>
        </div>
      </div>
      <p className="gw-lede">
        Shady checks Costco, warehouse clubs and partner drops every few hours for gift cards selling under face
        value, then pings you before they sell out.
      </p>
      <ul className="gw-list">
        {GIFT_CARDS.map((g) => (
          <li key={g.brand} className={g.hot ? "hot" : ""}>
            <b>{g.brand}</b>
            <span className="mono">{g.deal}</span>
            <span className="gw-where">{g.where}</span>
            <span className="gw-status">{g.status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "As we grow" — tells him new partners get matched to his preferences automatically. */
export function GrowingPartners({ profile }: { profile: Profile | null }) {
  const lanes = [
    hasPerk(profile, "inkind") ? "More fast-casual spots on inKind, ranked next to Dig and Just Salad" : "Restaurants that match how you actually eat",
    hasPerk(profile, "bilt") ? "Bilt transfer-partner airlines and hotels" : "Airlines and hotels your cards already earn on",
    profile?.city ? `Weekend stays within 3 hours of ${profile.city}` : "Weekend stays near you",
    "Gift cards for brands you already buy",
  ];
  return (
    <div className="card growing">
      <p className="eyebrow"><Sparkle size={12} /> Partner pipeline</p>
      <h3>Your deal feed grows as we do.</h3>
      <p>Every new partner gets matched against your VibeGraph™. If it fits how you live, it lands in your feed. If it doesn't, you never see it.</p>
      <ul className="checks">
        {lanes.map((l) => <li key={l}>{l}</li>)}
      </ul>
      <p className="fineprint">3 partners in final talks this month.</p>
    </div>
  );
}
