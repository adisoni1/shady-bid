import type { CSSProperties } from "react";
import type { WalletCard } from "./types";
import { styleCard } from "./cards";

/** Stable fake last-4 per card, so it doesn't change between renders. */
const last4 = (key: string) => {
  let h = 7;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) % 10000;
  return String(h).padStart(4, "0");
};

function Network({ net }: { net: string }) {
  if (net === "VISA") return <span className="net visa">VISA</span>;
  if (net === "MC") return <span className="net mc" aria-label="Mastercard"><i /><i /></span>;
  if (net === "AMEX") return <span className="net amex">AMEX</span>;
  if (net === "DISC") return <span className="net disc">DISC<b>●</b>VER</span>;
  return <span className="net plain">{net}</span>;
}

const Contactless = () => (
  <svg className="wc-nfc" viewBox="0 0 20 20" aria-hidden="true">
    {[4, 8, 12].map((r) => <path key={r} d={`M${6 + r / 2} ${10 - r / 1.6} A${r} ${r} 0 0 1 ${6 + r / 2} ${10 + r / 1.6}`} />)}
  </svg>
);

export function CardFace({ card, holder, crown }: { card: WalletCard; holder?: string; crown?: boolean }) {
  const c = styleCard(card);
  const style = {
    "--g1": c.gradient[0],
    "--g2": c.gradient[1],
    "--accent": c.accent ?? "transparent",
    color: c.ink,
  } as CSSProperties;
  return (
    <div className={`wcard f-${c.finish ?? "plastic"} p-${c.pattern ?? "none"}${c.accent ? " has-accent" : ""}`} style={style}>
      <div className="wc-top">
        <span className="wc-issuer">{c.issuer ?? ""}</span>
        <span className="wc-name">{c.name}{crown && " 👑"}</span>
      </div>
      <div className="wc-mid">
        <span className="wc-chip"><i /><i /><i /></span>
        <Contactless />
      </div>
      <div className="wc-bottom">
        <div>
          <div className="wc-num">•••• {last4(c.key)}</div>
          <div className="wc-holder">{(holder ?? "Card member").toUpperCase()}</div>
        </div>
        <Network net={c.network} />
      </div>
    </div>
  );
}

export default function Wallet({ cards, favorite, holder }: { cards: WalletCard[]; favorite?: string; holder?: string }) {
  // Favorite card goes last = on top of the stack, fully visible; others peek out above it with issuer + name showing.
  const sorted = [...cards].sort((a, b) => (a.key === favorite ? 1 : b.key === favorite ? -1 : 0));
  return (
    <div className="wallet">
      <div className="wallet-head">
        <span>💳 Wallet</span>
        <span className="wallet-count">{cards.length} card{cards.length === 1 ? "" : "s"}</span>
      </div>
      {cards.length === 0 ? (
        <div className="wallet-empty">Empty. Shady will ask about this.</div>
      ) : (
        <div className="wallet-stack">
          {sorted.map((c, i) => (
            <div key={c.key} className="wslot pop-in" style={{ zIndex: i + 1 }}>
              <CardFace card={c} holder={holder} crown={c.key === favorite} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
