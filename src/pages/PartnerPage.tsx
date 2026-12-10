import { Link, useParams } from "react-router-dom";
import { getPartner, partners } from "../data/partners";
import ComingSoon from "./ComingSoon";

export default function PartnerPage() {
  const { slug } = useParams();
  const p = getPartner(slug);
  if (!p) return <ComingSoon title="Partner not found" blurb="This partner is still in stealth. Check back after our Series A." />;

  return (
    <section className="section narrow">
      <Link to="/#partners" className="back">← All partners</Link>
      <div className="partner-hero">
        <span className="partner-emoji big">{p.emoji}</span>
        <div>
          <p className="eyebrow">{p.category} · Launch partner</p>
          <h1>{p.name}</h1>
          <p className="lede">{p.tagline}</p>
        </div>
      </div>

      <div className="card">
        <h3>Why {p.name} is on Shady Bid</h3>
        <p>{p.blurb}</p>
      </div>

      <div className="card deal-preview">
        <div className="deal-head">
          <span className="badge badge-beta">Beta preview</span>
          <span className="disc-pill big">{p.discount}</span>
        </div>
        <h3>{p.sampleDeal}</h3>
        <p className="blur-price">$<span>{(37 + p.name.length * 7).toFixed(2)}</span></p>
        <p className="fineprint">🔒 Price unlocks for beta testers</p>
        <p className="fineprint">Best vibe match:</p>
        <div className="chips">
          {p.vibeMatch.map((v) => <span key={v} className="chip on">{v}</span>)}
        </div>
        <Link to="/#apply" className="btn btn-lg btn-block">Request an invite to claim</Link>
      </div>

      <p className="eyebrow" style={{ marginTop: 48 }}>Other partners</p>
      <div className="chips">
        {partners.filter((x) => x.slug !== p.slug).map((x) => (
          <Link key={x.slug} to={`/partners/${x.slug}`} className="chip">{x.emoji} {x.name}</Link>
        ))}
      </div>
    </section>
  );
}
