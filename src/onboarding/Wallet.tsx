import type { WalletCard } from "./types";

export default function Wallet({ cards, favorite }: { cards: WalletCard[]; favorite?: string }) {
  // Favorite card goes last = on top of the stack, fully visible; others peek out above it with their names showing.
  const sorted = [...cards].sort((a, b) => (a.key === favorite ? 1 : b.key === favorite ? -1 : 0));
  return (
    <div className="wallet">
      <div className="wallet-head">
        <span>💳 Wallet</span>
        <span className="wallet-count">{cards.length} card{cards.length === 1 ? "" : "s"}</span>
      </div>
      {cards.length === 0 ? (
        <div className="wallet-empty">Empty. Haggs will ask about this.</div>
      ) : (
        <div className="wallet-stack" style={{ height: 96 + (sorted.length - 1) * 26 }}>
          {sorted.map((c, i) => (
            <div
              key={c.key}
              className="wcard pop-in"
              style={{
                top: i * 26,
                zIndex: i + 1,
                background: `linear-gradient(135deg, ${c.gradient[0]}, ${c.gradient[1]})`,
                color: c.ink,
              }}
            >
              <span className="wcard-name">{c.name}{c.key === favorite && " 👑"}</span>
              <span className="wcard-net">{c.network}</span>
              <span className="wcard-chip" />
              <span className="wcard-num">•••• •••• •••• ••••</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
