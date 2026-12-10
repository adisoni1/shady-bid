const COLORS = ["#40e0d0", "#a7fff6", "#ff5fa2", "#ffd166", "#ffffff"];

export default function Confetti({ count = 70 }: { count?: number }) {
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <i
          key={i}
          style={{
            left: `${Math.random() * 100}%`,
            background: COLORS[i % COLORS.length],
            animationDelay: `${Math.random() * 0.4}s`,
            animationDuration: `${1.4 + Math.random() * 1.4}s`,
            transform: `rotate(${Math.random() * 360}deg)`,
            ["--drift" as string]: `${(Math.random() - 0.5) * 220}px`,
          }}
        />
      ))}
    </div>
  );
}
