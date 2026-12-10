import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ScratchCard from "./ScratchCard";
import Confetti from "./Confetti";
import { Sparkle } from "../components/Logo";
import { dealOfTheDay, todayKey } from "../data/dailyDeals";

const STORE = "hagglr.scratch";
const CLAIM_WINDOW_MS = 15 * 60 * 1000;

type State = { date: string; revealedAt?: number; claimed?: boolean; queue?: number };

function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) ?? "null") as State | null;
    if (s && s.date === todayKey()) return s;
  } catch { /* ignore */ }
  return { date: todayKey() };
}

const fmt = (ms: number) => {
  const t = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return (h ? `${h}:` : "") + `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export default function DealOfTheDay() {
  const deal = dealOfTheDay();
  const [st, setSt] = useState<State>(load);
  const [now, setNow] = useState(Date.now());
  const [party, setParty] = useState(false);
  const hasPersona = !!localStorage.getItem("hagglr.persona");

  useEffect(() => { localStorage.setItem(STORE, JSON.stringify(st)); }, [st]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const revealed = !!st.revealedAt;
  const claimLeft = revealed ? st.revealedAt! + CLAIM_WINDOW_MS - now : 0;
  const expired = revealed && !st.claimed && claimLeft <= 0;
  const midnight = new Date(); midnight.setHours(24, 0, 0, 0);
  const off = Math.round((1 - deal.now / deal.was) * 100);

  function onReveal() {
    setSt((s) => ({ ...s, revealedAt: Date.now() }));
    setParty(true);
    setTimeout(() => setParty(false), 3200);
  }

  return (
    <div className="dotd">
      {party && <Confetti />}
      <div className="dotd-head">
        <span className="badge badge-beta">Deal of the day</span>
        <span className="dotd-meta">{1284 + new Date().getHours() * 37} people scratched today</span>
      </div>

      <ScratchCard revealed={revealed} onReveal={onReveal} label="Scratch to reveal">
        <div className="dotd-prize">
          <div className="dotd-top">
            <span className="dotd-emoji">{deal.emoji}</span>
            <span className="disc-pill big">-{off}%</span>
          </div>
          <p className="eyebrow">{deal.partner}</p>
          <h3 className="dotd-title">{deal.title}</h3>
          <div className="dotd-price">
            <s>${deal.was.toLocaleString()}</s>
            <b>${deal.now}</b>
          </div>
          <p className="dotd-perk">{deal.perk}</p>
        </div>
      </ScratchCard>

      {revealed && (
        <div className="dotd-claim pop-in">
          {st.claimed ? (
            <div className="claimed">
              <b><Sparkle size={13} /> Shady is negotiating your claim…</b>
              <p>You're <strong>#{st.queue}</strong> in the claim queue. This deal unlocks for you the moment the app launches. Keep notifications on.</p>
            </div>
          ) : expired ? (
            <div className="claimed">
              <b>Claim window expired.</b>
              <p>Someone with a more compatible rising sign grabbed it. New scratch-off in {fmt(midnight.getTime() - now)}.</p>
            </div>
          ) : hasPersona ? (
            <>
              <button className="btn btn-lg btn-block" onClick={() => setSt((s) => ({ ...s, claimed: true, queue: 3 + Math.floor(Math.random() * 9) }))}>
                Claim for ${deal.now}
              </button>
              <p className="fineprint center">Claim window closes in <strong className="timer">{fmt(claimLeft)}</strong></p>
            </>
          ) : (
            <>
              <Link to="/onboarding" className="btn btn-lg btn-block">Build your VibeGraph™ to claim</Link>
              <p className="fineprint center">
                Partners only release this to matched profiles. <strong className="timer">{fmt(claimLeft)}</strong> left
              </p>
            </>
          )}
        </div>
      )}

      <div className="dotd-foot">
        <span>Next scratch-off in <b>{fmt(midnight.getTime() - now)}</b></span>
        <span className="dotd-link"><Link to={`/partners/${deal.partnerSlug}`}>About {deal.partner} →</Link></span>
      </div>
    </div>
  );
}
