import { Fragment, type ElementType } from "react";
import type { OutfitPiece, Profile } from "./types";

/*
 * Chibi "soft clay" avatar. Everything is pre-drawn SVG (no image generation):
 * flat base shapes + a shared highlight/shadow overlay gradient give the 3D clay look.
 */

const GROUND = 292;

type ShapeProps = Record<string, string | number | undefined> & { fill: string };
/** Draws a shape, then the same shape again filled with the clay-shading overlay. */
const shaded = (Tag: "circle" | "ellipse" | "rect" | "path", props: ShapeProps, key?: string | number) => {
  const T = Tag as unknown as ElementType;
  return (
    <Fragment key={key}>
      <T {...props} />
      <T {...props} fill="url(#sb-clay)" stroke="none" />
    </Fragment>
  );
};

type Hair = "messy" | "bun" | "short" | "pigtails";

type ChibiProps = {
  x: number;
  s: number;
  skin: string;
  hair: string;
  hairStyle: Hair;
  top?: Partial<OutfitPiece>;
  bottoms?: Partial<OutfitPiece>;
  shoes?: Partial<OutfitPiece>;
  hat?: OutfitPiece;
  accessory?: OutfitPiece;
  className?: string;
  flip?: boolean;
};

function HairBack({ style, color }: { style: Hair; color: string }) {
  if (style === "bun") return <>{shaded("circle", { cx: 6, cy: -212, r: 24, fill: color })}</>;
  if (style === "pigtails")
    return <>{shaded("ellipse", { cx: -62, cy: -140, rx: 16, ry: 24, fill: color })}{shaded("ellipse", { cx: 62, cy: -140, rx: 16, ry: 24, fill: color })}</>;
  return null;
}

function HairFront({ style, color }: { style: Hair; color: string }) {
  if (style === "messy")
    return (
      <>
        {shaded("path", {
          d: "M-61 -146 C-66 -196 -32 -216 2 -214 C38 -216 68 -194 61 -144 C56 -160 48 -170 36 -168 C34 -180 22 -186 12 -176 C6 -188 -10 -188 -14 -176 C-24 -184 -42 -178 -44 -166 C-52 -166 -58 -158 -61 -146 Z",
          fill: color,
        })}
        <path d="M-6 -212 C-2 -226 10 -228 16 -220 C10 -222 4 -218 2 -212 Z" fill={color} />
        <path d="M18 -210 C26 -222 38 -220 40 -210 C34 -214 26 -212 22 -206 Z" fill={color} />
      </>
    );
  if (style === "short")
    return <>{shaded("path", { d: "M-58 -148 C-62 -196 -30 -212 0 -212 C30 -212 62 -196 58 -148 C46 -172 20 -178 0 -176 C-20 -178 -46 -172 -58 -148 Z", fill: color })}</>;
  // bun / pigtails: smooth cap with a soft side part
  return (
    <>
      {shaded("path", { d: "M-60 -144 C-64 -194 -30 -212 2 -212 C34 -212 64 -192 60 -144 C52 -168 34 -178 14 -176 C4 -180 -6 -170 -10 -164 C-26 -176 -48 -168 -60 -144 Z", fill: color })}
      <rect x={26} y={-196} width={18} height={7} rx={3.5} fill="#ff8fb1" transform="rotate(-24 35 -192)" />
    </>
  );
}

function Chibi({ x, s, skin, hair, hairStyle, top, bottoms, shoes, hat, accessory, className, flip }: ChibiProps) {
  const hoodie = top?.color ?? "#f4f3ef";
  const hoodieInk = top?.ink ?? "#8a8f8f";
  const pants = bottoms?.color ?? "#e9e7e1";
  const slipper = shoes?.color ?? "#ffffff";
  return (
    <g className={className} transform={`translate(${x} ${GROUND}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={2} rx={48} ry={8} fill="#0B0F10" opacity={0.12} filter="url(#sb-soft)" />

      {/* legs (joggers) */}
      {shaded("rect", { x: -25, y: -46, width: 22, height: 40, rx: 10, fill: pants })}
      {shaded("rect", { x: 3, y: -46, width: 22, height: 40, rx: 10, fill: pants })}
      <rect x={-25} y={-16} width={22} height={6} rx={3} fill="#0B0F10" opacity={0.06} />
      <rect x={3} y={-16} width={22} height={6} rx={3} fill="#0B0F10" opacity={0.06} />
      {bottoms?.label && <text x={18} y={-32} fontSize={5} textAnchor="middle" fill={bottoms.ink} fontWeight={700}>{bottoms.label}</text>}

      {/* slippers / sneakers */}
      {shaded("ellipse", { cx: -16, cy: -6, rx: 18, ry: 9, fill: slipper })}
      {shaded("ellipse", { cx: 16, cy: -6, rx: 18, ry: 9, fill: slipper })}
      {shoes?.label && (
        <>
          <text x={-16} y={-3} fontSize={6} textAnchor="middle" fill={shoes.ink} fontWeight={800}>{shoes.label}</text>
          <text x={16} y={-3} fontSize={6} textAnchor="middle" fill={shoes.ink} fontWeight={800}>{shoes.label}</text>
        </>
      )}

      {/* arms (behind body) */}
      {shaded("ellipse", { cx: -40, cy: -70, rx: 12, ry: 25, fill: hoodie, transform: "rotate(14 -40 -70)" })}
      {shaded("ellipse", { cx: 40, cy: -70, rx: 12, ry: 25, fill: hoodie, transform: "rotate(-14 40 -70)" })}
      {shaded("circle", { cx: -45, cy: -47, r: 8.5, fill: skin })}
      {shaded("circle", { cx: 45, cy: -47, r: 8.5, fill: skin })}

      {/* hoodie body */}
      {shaded("rect", { x: -38, y: -102, width: 76, height: 64, rx: 28, fill: hoodie })}
      <rect x={-22} y={-62} width={44} height={16} rx={8} fill="#0B0F10" opacity={0.06} />
      <path d="M-9 -100 L-10 -84" stroke={hoodieInk} strokeWidth={2} strokeLinecap="round" opacity={0.7} />
      <path d="M9 -100 L10 -84" stroke={hoodieInk} strokeWidth={2} strokeLinecap="round" opacity={0.7} />
      <circle cx={-10} cy={-83} r={2.2} fill={hoodieInk} opacity={0.8} />
      <circle cx={10} cy={-83} r={2.2} fill={hoodieInk} opacity={0.8} />
      {top?.label && (
        <text x={0} y={-68} fontSize={top.label.length > 8 ? 6.5 : 10} textAnchor="middle" fill={top.ink} fontWeight={800} letterSpacing={0.4}>
          {top.label}
        </text>
      )}
      {accessory?.kind === "chain" && <path d="M-16 -100 Q0 -84 16 -100" stroke="#e7c35a" strokeWidth={2.5} fill="none" />}
      {accessory?.kind === "bag" && (
        <g>
          <path d="M-30 -98 L34 -54" stroke={accessory.color} strokeWidth={3.5} strokeLinecap="round" />
          {shaded("rect", { x: 22, y: -62, width: 30, height: 24, rx: 7, fill: accessory.color })}
          <text x={37} y={-46} fontSize={8} textAnchor="middle" fill={accessory.ink} fontWeight={800}>{accessory.label}</text>
        </g>
      )}
      {accessory?.kind === "watch" && (
        <g>
          <rect x={-54} y={-56} width={18} height={7} rx={3} fill={accessory.color} transform="rotate(14 -45 -52)" />
          <circle cx={-45} cy={-53} r={3} fill={accessory.ink} />
        </g>
      )}

      {/* head */}
      <HairBack style={hairStyle} color={hair} />
      {shaded("circle", { cx: -57, cy: -140, r: 10, fill: skin })}
      {shaded("circle", { cx: 57, cy: -140, r: 10, fill: skin })}
      {shaded("circle", { cx: 0, cy: -148, r: 60, fill: skin })}
      {/* face */}
      <ellipse cx={-32} cy={-126} rx={11} ry={6.5} fill="#ff8fa3" opacity={0.5} filter="url(#sb-soft)" />
      <ellipse cx={32} cy={-126} rx={11} ry={6.5} fill="#ff8fa3" opacity={0.5} filter="url(#sb-soft)" />
      <circle cx={-20} cy={-140} r={5.2} fill="#2a2228" />
      <circle cx={20} cy={-140} r={5.2} fill="#2a2228" />
      <circle cx={-18.4} cy={-141.8} r={1.6} fill="#fff" />
      <circle cx={21.6} cy={-141.8} r={1.6} fill="#fff" />
      <path d="M-5 -124 Q0 -119.5 5 -124" stroke="#2a2228" strokeWidth={2} fill="none" strokeLinecap="round" />
      {!hat && <HairFront style={hairStyle} color={hair} />}

      {accessory?.kind === "glasses" && (
        <g fill="none" stroke={accessory.color} strokeWidth={3}>
          <circle cx={-20} cy={-140} r={12} />
          <circle cx={20} cy={-140} r={12} />
          <path d="M-8 -141 Q0 -145 8 -141" />
        </g>
      )}
      {hat && (
        <g>
          {shaded("path", { d: "M-62 -150 C-64 -206 -30 -222 0 -222 C30 -222 64 -206 62 -150 Z", fill: hat.color })}
          {shaded("rect", { x: -64, y: -162, width: 128, height: 18, rx: 9, fill: hat.color })}
          <rect x={-64} y={-162} width={128} height={18} rx={9} fill="#000" opacity={0.08} />
          <text x={0} y={-149} fontSize={hat.label.length > 6 ? 8 : 11} textAnchor="middle" fill={hat.ink} fontWeight={800}>{hat.label}</text>
          {shaded("circle", { cx: 0, cy: -224, r: 9, fill: hat.color })}
        </g>
      )}
    </g>
  );
}

function Dog({ x, flip }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${flip ? -1 : 1} 1)`} className="pop-in">
      <ellipse cx={0} cy={2} rx={30} ry={5} fill="#0B0F10" opacity={0.12} filter="url(#sb-soft)" />
      {shaded("ellipse", { cx: -4, cy: -18, rx: 26, ry: 17, fill: "#e8b36a" })}
      {shaded("ellipse", { cx: -16, cy: -4, rx: 6, ry: 5, fill: "#e8b36a" })}
      {shaded("ellipse", { cx: 8, cy: -4, rx: 6, ry: 5, fill: "#e8b36a" })}
      <path d="M-30 -24 Q-42 -34 -36 -42" stroke="#e8b36a" strokeWidth={6} strokeLinecap="round" fill="none" />
      {shaded("circle", { cx: 20, cy: -36, r: 19, fill: "#f0c07a" })}
      {shaded("ellipse", { cx: 6, cy: -38, rx: 7, ry: 13, fill: "#c98c45", transform: "rotate(18 6 -38)" })}
      {shaded("ellipse", { cx: 34, cy: -38, rx: 7, ry: 13, fill: "#c98c45", transform: "rotate(-18 34 -38)" })}
      {shaded("ellipse", { cx: 24, cy: -29, rx: 9, ry: 6.5, fill: "#fbe3bf" })}
      <circle cx={14} cy={-40} r={2.6} fill="#2a2228" />
      <circle cx={28} cy={-40} r={2.6} fill="#2a2228" />
      <ellipse cx={24} cy={-32} rx={3.2} ry={2.4} fill="#2a2228" />
      <ellipse cx={10} cy={-30} rx={4} ry={2.5} fill="#ff8fa3" opacity={0.5} />
    </g>
  );
}

function Cat({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} ${GROUND})`} className="pop-in">
      <ellipse cx={0} cy={2} rx={24} ry={5} fill="#0B0F10" opacity={0.12} filter="url(#sb-soft)" />
      <path d="M14 -10 Q36 -8 32 -32" stroke="#9aa3a6" strokeWidth={6} strokeLinecap="round" fill="none" />
      {shaded("ellipse", { cx: 0, cy: -16, rx: 20, ry: 16, fill: "#aab3b5" })}
      {shaded("path", { d: "M-16 -42 L-14 -62 L-2 -48 Z", fill: "#aab3b5" })}
      {shaded("path", { d: "M16 -42 L14 -62 L2 -48 Z", fill: "#aab3b5" })}
      {shaded("circle", { cx: 0, cy: -40, r: 18, fill: "#b8c0c2" })}
      <circle cx={-7} cy={-42} r={2.4} fill="#2a2228" />
      <circle cx={7} cy={-42} r={2.4} fill="#2a2228" />
      <path d="M-2 -35 L0 -33 L2 -35" stroke="#2a2228" strokeWidth={1.5} fill="none" />
      <ellipse cx={-11} cy={-34} rx={4} ry={2.4} fill="#ff8fa3" opacity={0.5} />
      <ellipse cx={11} cy={-34} rx={4} ry={2.4} fill="#ff8fa3" opacity={0.5} />
    </g>
  );
}

const KID_TOPS = ["#ffd38a", "#bfe8c8", "#ffc7d6"];

export default function Avatar({ profile }: { profile: Profile }) {
  const { outfit, family } = profile;
  const kidsX = [292, 334, 46];
  const petX = [250, 128, 70];
  return (
    <svg viewBox="0 0 380 320" className="avatar-svg" role="img" aria-label="Your Shady Bid persona">
      <defs>
        <radialGradient id="sb-clay" cx="34%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="38%" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="72%" stopColor="#000" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.2" />
        </radialGradient>
        <linearGradient id="sb-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4fbfa" />
          <stop offset="100%" stopColor="#e2f4f1" />
        </linearGradient>
        <linearGradient id="sb-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#efe4d6" />
          <stop offset="100%" stopColor="#e4d5c3" />
        </linearGradient>
        <filter id="sb-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6" /></filter>
        <clipPath id="sb-room"><rect x={0} y={0} width={380} height={320} rx={22} /></clipPath>
      </defs>

      {/* cozy little room */}
      <g clipPath="url(#sb-room)">
        <rect x={0} y={0} width={380} height={320} fill="url(#sb-wall)" />
        <rect x={0} y={246} width={380} height={80} fill="url(#sb-floor)" />
        <rect x={28} y={34} width={84} height={70} rx={10} fill="#fff" opacity={0.9} />
        <rect x={34} y={40} width={72} height={58} rx={6} fill="#cdeee9" />
        <path d="M70 40 V98 M34 69 H106" stroke="#fff" strokeWidth={3} />
        <ellipse cx={190} cy={GROUND + 4} rx={150} ry={22} fill="#14CFC4" opacity={0.16} />
        <ellipse cx={190} cy={GROUND + 4} rx={120} ry={15} fill="#14CFC4" opacity={0.12} />
        {/* plant */}
        <g transform="translate(346 250)">
          {shaded("ellipse", { cx: -8, cy: -40, rx: 9, ry: 20, fill: "#7cc49a", transform: "rotate(-24 -8 -40)" })}
          {shaded("ellipse", { cx: 8, cy: -44, rx: 9, ry: 22, fill: "#6ab88b", transform: "rotate(18 8 -44)" })}
          {shaded("rect", { x: -16, y: -22, width: 32, height: 26, rx: 8, fill: "#f7f2ea" })}
        </g>
      </g>

      {family.partner && (
        <Chibi className="pop-in" x={104} s={0.82} skin="#f3cdb0" hair="#3b2a22" hairStyle="bun" top={{ color: "#ffd9e4", ink: "#d48aa0" }} bottoms={{ color: "#f3efe8" }} shoes={{ color: "#fff" }} flip />
      )}
      {Array.from({ length: Math.min(family.kids, 3) }).map((_, i) => (
        <Chibi key={i} className="pop-in" x={kidsX[i]} s={0.5} skin="#f6d4b8" hair={i % 2 ? "#3b2a22" : "#6b4a2b"} hairStyle={i % 2 ? "pigtails" : "short"} top={{ color: KID_TOPS[i], ink: "#9a8a6a" }} bottoms={{ color: "#dfe7f2" }} />
      ))}

      <Chibi
        x={190}
        s={1}
        skin="#f0c6a4"
        hair="#2b211c"
        hairStyle="messy"
        top={outfit.top}
        bottoms={outfit.bottoms}
        shoes={outfit.shoes}
        hat={outfit.hat}
        accessory={outfit.accessory}
      />

      {family.pets.map((pet, i) =>
        pet === "🐕" ? <Dog key={i} x={petX[i]} flip={i % 2 === 1} />
        : pet === "🐈" ? <Cat key={i} x={petX[i]} />
        : <text key={i} className="pop-in" x={petX[i]} y={GROUND - 2} fontSize={30} textAnchor="middle">{pet}</text>
      )}
      {family.kids > 3 && <text x={350} y={GROUND - 120} fontSize={14} fill="#08776F" fontWeight={700}>+{family.kids - 3}</text>}

      {profile.zodiac && (
        <text x={352} y={36} fontSize={20} fill="#08776F" textAnchor="end">{profile.zodiac.split(" ")[0]}</text>
      )}
      {profile.emojis && (
        <text x={352} y={64} fontSize={18} textAnchor="end">{profile.emojis}</text>
      )}
    </svg>
  );
}
