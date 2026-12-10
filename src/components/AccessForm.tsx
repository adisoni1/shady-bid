import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { submitAccessRequest } from "../lib/waitlist";

const ZODIAC = [
  "♈ Aries", "♉ Taurus", "♊ Gemini", "♋ Cancer", "♌ Leo", "♍ Virgo",
  "♎ Libra", "♏ Scorpio", "♐ Sagittarius", "♑ Capricorn", "♒ Aquarius", "♓ Pisces",
];
const MBTI = ["INTJ","INTP","ENTJ","ENTP","INFJ","INFP","ENFJ","ENFP","ISTJ","ISFJ","ESTJ","ESFJ","ISTP","ISFP","ESTP","ESFP","Never taken it (red flag)"];
const VIBES = ["Main character", "Chaotic neutral", "Quiet luxury", "Gym rat", "Corporate baddie", "Goblin mode", "Soft life", "Side-quest enjoyer"];
const CATEGORIES = ["🏨 Hotels", "✈️ Flights", "🚗 Car rentals", "🛋️ Luxury stays", "🍣 Food", "🎟️ Experiences", "📦 Mystery boxes"];
const BUDGETS = ["Broke but hopeful", "Treat yourself (sometimes)", "Money is a construct", "I'll know it when I see it"];
const THINKING = [
  "Embedding your aura…",
  "Cross-referencing your rising sign…",
  "Consulting the vibe oracle…",
  "Negotiating with partner agents…",
  "Allocating GPU hours to you specifically…",
];

export default function AccessForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [thinking, setThinking] = useState(THINKING[0]);
  const [position, setPosition] = useState(0);
  const [cats, setCats] = useState<string[]>([]);
  const [firstName, setFirstName] = useState("");

  const toggleCat = (c: string) =>
    setCats((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    setFirstName(get("name").split(" ")[0]);
    setStatus("loading");
    let i = 0;
    const t = setInterval(() => setThinking(THINKING[++i % THINKING.length]), 400);
    const { position } = await submitAccessRequest({
      name: get("name"),
      email: get("email"),
      phone: get("phone"),
      city: get("city"),
      zodiac: get("zodiac"),
      rising: get("rising"),
      mbti: get("mbti"),
      vibe: get("vibe"),
      dealCategories: cats,
      budget: get("budget"),
      spiritCompany: get("spiritCompany"),
      hotTake: get("hotTake"),
    });
    clearInterval(t);
    setPosition(position);
    setStatus("done");
  }

  if (status === "done") {
    return (
      <div className="card form-card success">
        <div className="success-emoji">🎉</div>
        <h3>You're in the queue, {firstName || "legend"}.</h3>
        <p>
          Your VibeGraph™ has been generated. You are <strong>#{position}</strong> on the beta waitlist.
        </p>
        <p className="fineprint">
          Our partner agents are already reviewing your profile. Expect a personal deal drop once beta
          cohort 1 opens. Don't tell your friends. Actually, do. It moves you up.
        </p>
        <Link to="/onboarding" className="btn btn-lg" style={{ marginTop: 12 }}>
          Skip the line: chat with your AI agent →
        </Link>
      </div>
    );
  }

  return (
    <form className="card form-card" onSubmit={onSubmit}>
      {status === "loading" && (
        <div className="form-overlay">
          <div className="spinner" />
          <p>{thinking}</p>
        </div>
      )}

      <h3>Tell our AI about yourself</h3>
      <p className="form-sub">Takes ~60 seconds. Every field improves your match accuracy by at least 11%.*</p>

      <div className="grid-2">
        <label>Full name<input name="name" required placeholder="Elon Bezos" /></label>
        <label>Email<input name="email" type="email" required placeholder="you@startup.ai" /></label>
        <label>Phone <span className="opt">(for flash deals)</span><input name="phone" type="tel" placeholder="+1 555 420 6969" /></label>
        <label>City<input name="city" required placeholder="Where do you touch grass?" /></label>
      </div>

      <div className="grid-3">
        <label>Sun sign
          <select name="zodiac" required defaultValue="">
            <option value="" disabled>Select…</option>
            {ZODIAC.map((z) => <option key={z}>{z}</option>)}
          </select>
        </label>
        <label>Rising <span className="opt">(bonus pts)</span>
          <select name="rising" defaultValue="">
            <option value="">No idea</option>
            {ZODIAC.map((z) => <option key={z}>{z}</option>)}
          </select>
        </label>
        <label>MBTI
          <select name="mbti" defaultValue="">
            <option value="" disabled>Select…</option>
            {MBTI.map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
      </div>
      <p className="why">💡 Why? Partners target by personality. A Scorpio gets very different hotel deals than a Libra.</p>

      <label>Your current vibe
        <select name="vibe" required defaultValue="">
          <option value="" disabled>Pick the one that hurts…</option>
          {VIBES.map((v) => <option key={v}>{v}</option>)}
        </select>
      </label>

      <fieldset>
        <legend>What deals do you want? <span className="opt">(pick all that apply)</span></legend>
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button type="button" key={c} className={`chip ${cats.includes(c) ? "on" : ""}`} onClick={() => toggleCat(c)}>
              {c}
            </button>
          ))}
        </div>
      </fieldset>

      <label>Spending philosophy
        <select name="budget" required defaultValue="">
          <option value="" disabled>Be honest…</option>
          {BUDGETS.map((b) => <option key={b}>{b}</option>)}
        </select>
      </label>

      <label>If you were a company, which one would you be?
        <input name="spiritCompany" placeholder="e.g. a mid-size regional airline" />
      </label>
      <p className="why">💡 Why? Our partners want to reach their spiritual target audience. This is a real field in their dashboard.</p>

      <label>Your most controversial hot take
        <textarea name="hotTake" rows={2} placeholder="Used to calibrate your risk tolerance for mystery deals." />
      </label>

      <label className="consent">
        <input type="checkbox" required /> I consent to being vibe-matched and understand my aura may be used to train a small, ethical model.
      </label>

      <button className="btn btn-lg btn-block" type="submit" disabled={status === "loading"}>
        Request beta access ✨
      </button>
      <p className="fineprint center">*Statistic generated by our AI.</p>
    </form>
  );
}
