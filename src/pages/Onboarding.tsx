import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { QUESTIONS } from "../onboarding/questions";
import { emptyProfile, type Profile } from "../onboarding/types";
import Avatar from "../onboarding/Avatar";
import Wallet from "../onboarding/Wallet";
import { Mark, Sparkle } from "../components/Logo";
import { PersonalPerks } from "../components/Perks";
import { crewSummary } from "../onboarding/crew";
import { applyPatch, askShady, TOPIC_COUNT, type Turn } from "../onboarding/ai";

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
  // "ai" = live Gemini agent via /api/chat; "script" = offline keyword engine (no key, or the API failed).
  const [mode, setMode] = useState<"ai" | "script">("ai");
  const [covered, setCovered] = useState<string[]>([]);
  const [aiChips, setAiChips] = useState<string[]>([]);
  const history = useRef<Turn[]>([]);

  const q = QUESTIONS[step];
  const progress = mode === "ai"
    ? Math.round((Math.min(covered.length, TOPIC_COUNT) / TOPIC_COUNT) * 100)
    : Math.round((step / QUESTIONS.length) * 100);
  const chips = mode === "ai" ? aiChips : q?.chips ?? [];

  async function agentSay(text: string, why?: string) {
    setThinking("typing");
    await sleep(500 + Math.random() * 400);
    setThinking(null);
    setMsgs((m) => [...m, { from: "agent", text, why }]);
    history.current.push({ role: "agent", text });
    await sleep(text.length * 7 + 150); // let the typewriter finish
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      try {
        setThinking("Connecting to Shady…");
        const r = await askShady([], [], profile);
        setThinking(null);
        setAiChips(r.chips);
        await agentSay(r.reply, r.why);
      } catch {
        setThinking(null);
        setMode("script");
        await agentSay(QUESTIONS[0].ask(profile), QUESTIONS[0].why);
      }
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
    history.current.push({ role: "user", text: a });

    setThinking(THINKING[Math.floor(Math.random() * THINKING.length)]);
    if (mode === "ai") {
      try {
        const [r] = await Promise.all([askShady(history.current, covered, profile), sleep(700)]);
        const next = applyPatch(profile, r.patch);
        const nextCovered = [...new Set([...covered, ...r.covered])];
        setThinking(null);
        setMsgs((m) => m.map((x, i) => (i === idx ? { ...x, notes: r.notes } : x)));
        setProfile(next);
        setCovered(nextCovered);
        setAiChips(r.done ? [] : r.chips);
        localStorage.setItem(STORE, JSON.stringify(next));
        await agentSay(r.reply, r.done ? undefined : r.why);
        if (r.done || nextCovered.length >= TOPIC_COUNT + 2) setDone(true);
        setBusy(false);
        return;
      } catch {
        // Fall back to the scripted engine and keep going from roughly the same place.
        setThinking(null);
        setMode("script");
        const resume = Math.min(QUESTIONS.length - 1, Math.max(1, covered.length));
        setStep(resume);
        await agentSay("Signal dropped for a sec, switching to my offline brain. Where were we…");
        await agentSay(QUESTIONS[resume].ask(profile), QUESTIONS[resume].why);
        setBusy(false);
        return;
      }
    }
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
            <div className="agent-status"><span className="pulse-dot live" /> {mode === "ai" ? "online" : "offline mode"} · building your VibeGraph™</div>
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
            {chips.length > 0 && !busy && (
              <div className="chips">
                {chips.map((c) => <button type="button" key={c} className="chip" onClick={() => answer(c)}>{c}</button>)}
              </div>
            )}
            <div className="input-row">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                disabled={busy}
                placeholder={busy ? "Shady is thinking…" : (mode === "script" && q?.placeholder) || "Say anything. I understand vibes."}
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
          {crewSummary(profile) && <p className="persona-crew">Crew: {crewSummary(profile)}</p>}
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
          <Wallet cards={profile.cards} favorite={profile.favoriteCard} holder={profile.name} />
        </div>
        <div className="card">
          <PersonalPerks profile={profile} />
        </div>
        <div className="card match-card">
          <span>Deal match confidence</span>
          <b>{Math.min(99, 12 + profile.traits.length * 6 + profile.cards.length * 4 + profile.brands.length * 5 + (profile.perks?.length ?? 0) * 4)}%</b>
        </div>
      </aside>
    </section>
  );
}
