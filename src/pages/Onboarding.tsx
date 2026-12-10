import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { QUESTIONS } from "../onboarding/questions";
import { emptyProfile, type Profile } from "../onboarding/types";
import Avatar from "../onboarding/Avatar";
import Wallet from "../onboarding/Wallet";
import { Mark, Sparkle } from "../components/Logo";

type Msg = { from: "agent" | "user"; text: string; notes?: string[]; why?: string };

const STORE = "hagglr.persona";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const THINKING = ["Parsing your vibe…", "Updating VibeGraph™…", "Consulting partner agents…", "Embedding your aura…"];

function Typewriter({ text, onDone }: { text: string; onDone?: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= text.length) { onDone?.(); return; }
    const t = setTimeout(() => setN((x) => Math.min(text.length, x + 2)), 14);
    return () => clearTimeout(t);
  }, [n, text, onDone]);
  return <>{text.slice(0, n)}{n < text.length && <span className="caret">▍</span>}</>;
}

export default function Onboarding() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(true);
  const [thinking, setThinking] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [done, setDone] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const started = useRef(false);

  const q = QUESTIONS[step];
  const progress = Math.round((step / QUESTIONS.length) * 100);

  async function agentSay(text: string, why?: string) {
    setThinking("typing");
    await sleep(500 + Math.random() * 400);
    setThinking(null);
    setMsgs((m) => [...m, { from: "agent", text, why }]);
    await sleep(text.length * 7 + 150); // let the typewriter finish
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      await agentSay(QUESTIONS[0].ask(profile), QUESTIONS[0].why);
      setBusy(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, thinking]);

  useEffect(() => { if (!busy) inputRef.current?.focus(); }, [busy]);

  async function answer(text: string) {
    const a = text.trim();
    if (!a || busy || done) return;
    setBusy(true);
    setInput("");
    const idx = msgs.length;
    setMsgs((m) => [...m, { from: "user", text: a }]);

    setThinking(THINKING[Math.floor(Math.random() * THINKING.length)]);
    await sleep(900 + Math.random() * 600);
    const { profile: next, notes } = q.extract(a, profile);
    next.answers[q.id] = a;
    setThinking(null);
    setMsgs((m) => m.map((x, i) => (i === idx ? { ...x, notes } : x)));
    setProfile(next);
    localStorage.setItem(STORE, JSON.stringify(next));

    await agentSay(q.react(a, next, notes));
    const ns = step + 1;
    if (ns >= QUESTIONS.length) {
      await agentSay("Your persona is ready. Our partners are already fighting over you. 🥊");
      setStep(ns);
      setDone(true);
      setBusy(false);
      return;
    }
    setStep(ns);
    await agentSay(QUESTIONS[ns].ask(next), QUESTIONS[ns].why);
    setBusy(false);
  }

  const onSubmit = (e: FormEvent) => { e.preventDefault(); answer(input); };

  return (
    <section className="onboard">
      {/* CHAT */}
      <div className="card chat">
        <div className="chat-head">
          <div className="agent-avatar"><Mark size={30} /></div>
          <div>
            <b>Shady</b> <span className="agent-tag">AI deal agent</span>
            <div className="agent-status"><span className="pulse-dot live" /> online · building your VibeGraph™</div>
          </div>
          <div className="progress-pill">{done ? 100 : progress}%</div>
        </div>
        <div className="progress"><div style={{ width: `${done ? 100 : progress}%` }} /></div>

        <div className="chat-body" ref={chatRef}>
          {msgs.map((m, i) => (
            <div key={i} className={`msg ${m.from}`}>
              <div className="bubble">
                {m.from === "agent" && i === msgs.length - 1 ? <Typewriter text={m.text} /> : m.text}
              </div>
              {m.why && <div className="msg-why">Why we ask: {m.why}</div>}
              {m.notes && (
                <div className="notes">
                  {m.notes.map((n) => <span key={n} className="note pop-in"><Sparkle size={10} /> {n}</span>)}
                </div>
              )}
            </div>
          ))}
          {thinking && (
            <div className="msg agent">
              <div className="bubble thinking">
                {thinking === "typing" ? <span className="dots"><i /><i /><i /></span> : <><span className="mini-spin" /> {thinking}</>}
              </div>
            </div>
          )}
        </div>

        {done ? (
          <div className="chat-done">
            <Link to="/deals" className="btn btn-lg btn-block">Scratch my first deal</Link>
          </div>
        ) : (
          <form className="chat-input" onSubmit={onSubmit}>
            {q?.chips && !busy && (
              <div className="chips">
                {q.chips.map((c) => <button type="button" key={c} className="chip" onClick={() => answer(c)}>{c}</button>)}
              </div>
            )}
            <div className="input-row">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                disabled={busy}
                placeholder={busy ? "Shady is thinking…" : q?.placeholder ?? "Say anything. I understand vibes."}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); answer(input); } }}
              />
              <button className="btn send" disabled={busy || !input.trim()} aria-label="Send">↑</button>
            </div>
          </form>
        )}
      </div>

      {/* PERSONA */}
      <aside className="persona">
        <div className="card persona-card">
          <p className="eyebrow"><Sparkle size={12} /> Live persona · VibeGraph™ v0.3</p>
          <Avatar profile={profile} />
          <h2 className="persona-name">{profile.name ?? "Unknown Human"}</h2>
          <p className="persona-meta">
            {[profile.city && `📍 ${profile.city}`, profile.zodiac].filter(Boolean).join(" · ") || "Answer questions to generate your persona"}
          </p>
          {profile.brands.length > 0 && (
            <div className="brand-row">
              {profile.brands.map((b) => <span key={b} className="brand-tag pop-in">{b}</span>)}
            </div>
          )}
          {profile.traits.length > 0 && (
            <div className="chips traits">
              {profile.traits.map((t) => <span key={t} className="chip on pop-in">{t}</span>)}
            </div>
          )}
        </div>
        <div className="card">
          <Wallet cards={profile.cards} favorite={profile.favoriteCard} />
        </div>
        <div className="card match-card">
          <span>Deal match confidence</span>
          <b>{Math.min(99, 12 + profile.traits.length * 6 + profile.cards.length * 4 + profile.brands.length * 5)}%</b>
        </div>
      </aside>
    </section>
  );
}
