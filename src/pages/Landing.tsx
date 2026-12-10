import { Link } from "react-router-dom";
import { partners } from "../data/partners";
import AccessForm from "../components/AccessForm";
import { Sparkle } from "../components/Logo";

const stats = [
  { value: "47%", label: "avg. saved in alpha, stacked" },
  { value: "12", label: "proprietary vibe dimensions" },
  { value: "∞", label: "tokens burned (responsibly)" },
  { value: "2,341", label: "people on the waitlist" },
];

const steps = [
  {
    n: "01",
    title: "Tell us your vibe",
    body: "Zodiac, MBTI, your spirit company. Our VibeGraph™ model turns your personality into a 4,096-dimension deal embedding.",
  },
  {
    n: "02",
    title: "Brands drop surplus",
    body: "Hotels, airlines, rentals and restaurants list inventory that would otherwise go to waste. Like a food-rescue app, but for empty penthouses.",
  },
  {
    n: "03",
    title: "Our agents haggle",
    body: "Autonomous AI agents negotiate and bid in live auctions on your behalf, 24/7. You just wake up to deals.",
  },
];

const faqs = [
  {
    q: "Why do you need my zodiac sign?",
    a: "Our partners pay to reach a very specific audience. A Leo and a Virgo should never be offered the same villa. Astrology is the original recommendation algorithm; we just added transformers.",
  },
  {
    q: "How are the deals this good?",
    a: "Unsold inventory is worth $0 to a brand after midnight. We match it to the exact person most likely to love it, so partners recover revenue and you pay a fraction. Everyone wins (especially you).",
  },
  {
    q: "Is this actually AI?",
    a: "It is agentic, multimodal, retrieval-augmented and fine-tuned on the vibes of our seed investors. So yes.",
  },
  {
    q: "When does the app launch?",
    a: "Soon™. Beta cohort 1 gets access first. Fill out the form and keep your notifications on.",
  },
];

export default function Landing() {
  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="hero-inner">
          <div className="badges">
            <span className="badge badge-beta">Beta</span>
            <span className="badge">Backed by Andreessen Horowitz <em>(seed stage only)</em></span>
          </div>
          <h1>
            The deals that never <span className="grad">get posted.</span>
          </h1>
          <p className="lede">
            Shady Bid is an invite-only <strong>agentic deal engine</strong>. Hotels, airlines and rentals
            quietly hand us the inventory they can't sell. Our AI matches it to your vibe and bids it down
            to prices that feel slightly illegal.
          </p>
          <div className="hero-ctas">
            <Link to="/#apply" className="btn btn-lg">Request an invite</Link>
            <Link to="/#how" className="btn btn-ghost btn-lg">How it works</Link>
          </div>
          <p className="fineprint">
            The app is in private beta and coming soon. Invites go out in small batches, and we're letting in our <strong>first testers</strong> now.
          </p>

          <div className="deal-ticker">
            <div className="ticker-track">
              {[...partners, ...partners].map((p, i) => (
                <span key={i} className="ticker-item">
                  {p.emoji} <b>{p.name}</b> · {p.sampleDeal} <span className="disc">{p.discount}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats">
        {stats.map((s) => (
          <div key={s.label} className="stat">
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </section>

      {/* SCRATCH TEASER */}
      <section className="section scratch-teaser">
        <div className="card teaser-card">
          <div className="teaser-foil"><Sparkle size={56} color="#0B0F10" /><span>SCRATCH</span></div>
          <div>
            <p className="eyebrow"><Sparkle size={12} /> New: deal of the day</p>
            <h2>One scratch-off a day. <span className="grad">Up to 60% off, stacked for you.</span></h2>
            <p className="section-lede">Today's card is live. Scratch it, and you've got 15 minutes to claim before it goes to the next best vibe match.</p>
            <Link to="/deals" className="btn btn-lg">Scratch today's card</Link>
          </div>
        </div>
      </section>

      {/* HOW */}
      <div className="band-mist">
      <section id="how" className="section">
        <p className="eyebrow">How it works</p>
        <h2>Too much inventory. Not enough vibes. <span className="grad">We fixed it.</span></h2>
        <p className="section-lede">
          Every night, thousands of hotel rooms, rental cars and airline seats go unsold. Brands would
          rather quietly sell them at 30–40% off than let them go to waste, but only to the <em>right</em> people,
          without tanking their public prices. That's where
          you (and your birth chart) come in.
        </p>
        <div className="steps">
          {steps.map((s) => (
            <div key={s.n} className="card step">
              <span className="step-n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          ))}
        </div>
      </section>
      </div>

      {/* PARTNERS */}
      <section id="partners" className="section">
        <p className="eyebrow">Launch partners</p>
        <h2>Brands already dropping deals on Shady Bid</h2>
        <p className="section-lede">
          These partners list surplus inventory exclusively with us to reach hyper-targeted audiences.
          Tap one to see what they're offering beta testers.
        </p>
        <div className="partners">
          {partners.map((p) => (
            <Link key={p.slug} to={`/partners/${p.slug}`} className="card partner">
              <div className="partner-top">
                <span className="partner-emoji">{p.emoji}</span>
                <span className="disc-pill">{p.discount}</span>
              </div>
              <h3>{p.name}</h3>
              <p className="partner-cat">{p.category}</p>
              <p className="partner-tag">{p.tagline}</p>
              <span className="partner-link">View partner →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* APPLY */}
      <section id="apply" className="section apply">
        <div className="apply-copy">
          <p className="eyebrow">Beta cohort 1 · Limited spots</p>
          <h2>Request early access</h2>
          <p>
            We're onboarding our first beta testers now. To match you with the right deals (and the
            right partners with the right audience), our model needs to understand you on a
            <em> spiritual</em> level.
          </p>
          <ul className="checks">
            <li>First access to deals and live auctions</li>
            <li>Founding-member pricing, locked forever</li>
            <li>Your own personal deal-negotiating agent</li>
            <li>A Discord role nobody else can get</li>
          </ul>
          <p className="fineprint">
            Your data is used only to train your personal VibeGraph™ and match you with partner deals.
            We will never sell it (we're seed-funded, we don't need to yet).
          </p>
        </div>
        <AccessForm />
      </section>

      {/* FAQ */}
      <section className="section faq">
        <p className="eyebrow">FAQ</p>
        <h2>Questions our investors also asked</h2>
        <div className="faq-list">
          {faqs.map((f) => (
            <details key={f.q} className="card">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
