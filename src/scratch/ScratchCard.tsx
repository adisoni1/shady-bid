import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** 0–1: how much must be scratched before it auto-reveals. */
  threshold?: number;
  revealed?: boolean;
  onReveal?: () => void;
  label?: string;
};

/** A canvas "foil" over its children that you scratch off with mouse or finger. */
export default function ScratchCard({ children, threshold = 0.5, revealed = false, onReveal, label = "SCRATCH HERE" }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef(0);
  const [done, setDone] = useState(revealed);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (done) return;
    const c = canvas.current!, w = wrap.current!;
    const dpr = window.devicePixelRatio || 1;
    const { width, height } = w.getBoundingClientRect();
    c.width = width * dpr; c.height = height * dpr;
    const ctx = c.getContext("2d")!;
    ctx.scale(dpr, dpr);

    // Foil: turquoise metallic gradient + sparkles + diagonal stripes
    const g = ctx.createLinearGradient(0, 0, width, height);
    g.addColorStop(0, "#a7fff6"); g.addColorStop(0.35, "#40e0d0"); g.addColorStop(0.55, "#d8fffb");
    g.addColorStop(0.75, "#2bb8ab"); g.addColorStop(1, "#0fa3a3");
    ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 8;
    for (let x = -height; x < width; x += 22) { ctx.beginPath(); ctx.moveTo(x, height); ctx.lineTo(x + height, 0); ctx.stroke(); }
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.7})`;
      ctx.beginPath(); ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(3,40,38,.85)"; ctx.textAlign = "center";
    ctx.font = `700 ${Math.min(30, width / 12)}px "Space Grotesk", sans-serif`;
    ctx.fillText(label, width / 2, height / 2 - 4);
    ctx.font = `500 ${Math.min(14, width / 26)}px Inter, sans-serif`;
    ctx.fillText("🪙 use your mouse or finger", width / 2, height / 2 + 22);
  }, [done, label]);

  function pos(e: React.PointerEvent) {
    const r = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function scratch(e: React.PointerEvent) {
    if (!drawing.current || done) return;
    const ctx = canvas.current!.getContext("2d")!;
    const p = pos(e);
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "#000"; ctx.lineWidth = 46; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    const from = last.current ?? p;
    ctx.moveTo(from.x, from.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    last.current = p;
    if (++moves.current % 6 === 0) measure();
  }

  function measure() {
    const c = canvas.current!;
    const data = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let clear = 0, total = 0;
    for (let i = 3; i < data.length; i += 4 * 24) { total++; if (data[i] === 0) clear++; }
    const p = clear / total;
    setPct(p);
    if (p >= threshold) { setDone(true); onReveal?.(); }
  }

  return (
    <div ref={wrap} className={`scratch ${done ? "scratched" : ""}`}>
      <div className="scratch-content">{children}</div>
      {!done && (
        <canvas
          ref={canvas}
          className="scratch-foil"
          onPointerDown={(e) => { drawing.current = true; last.current = null; (e.target as HTMLElement).setPointerCapture(e.pointerId); scratch(e); }}
          onPointerMove={scratch}
          onPointerUp={() => { drawing.current = false; last.current = null; measure(); }}
          onPointerCancel={() => { drawing.current = false; }}
        />
      )}
      {!done && pct > 0.05 && <div className="scratch-meter">{Math.round((pct / threshold) * 100)}%</div>}
    </div>
  );
}
