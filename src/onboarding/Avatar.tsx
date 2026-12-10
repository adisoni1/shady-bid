import { Fragment, useEffect, useMemo, useRef, useState, type ElementType } from "react";
import type { OutfitPiece, Profile } from "./types";
import { crewOf, isAnimal, isPartner, isTurkey, who } from "./crew";

/*
 * The persona "universe": a chibi soft-clay room where his crew lives their lives.
 * All art is hand-built SVG (no image generation). Partners wander off for matcha,
 * refill the Owala, do Pilates, change fits and grab his hand. Tap anyone to make them jump.
 */

const GROUND = 286;
const FRONT = GROUND + 18; // foreground row (pets, Pilates mat)

// ---------- clay helpers ----------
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
type Held = "matcha" | "owala" | "phone" | null;
type Reach = "left" | "right" | null;

// ---------- props ----------
function Matcha() {
  return (
    <g>
      <path d="M-8 -14 L8 -14 L6 12 L-6 12 Z" fill="#fff" opacity={0.7} stroke="#cfd8d6" strokeWidth={0.8} />
      <path d="M-7.2 -5 L7.2 -5 L6 12 L-6 12 Z" fill="#9cc97a" />
      <path d="M-7.2 -5 L7.2 -5 L6.9 -1 L-6.9 -1 Z" fill="#eaf5dc" opacity={0.85} />
      <ellipse cx={0} cy={-14} rx={9.5} ry={3.2} fill="#fff" stroke="#d9e2e0" strokeWidth={0.8} />
      <rect x={1} y={-30} width={2.6} height={17} rx={1.3} fill="#2fbf6a" transform="rotate(8 2 -20)" />
    </g>
  );
}
function Owala() {
  return (
    <g>
      {shaded("rect", { x: -7.5, y: -16, width: 15, height: 34, rx: 6.5, fill: "#58c6c2" })}
      <path d="M-7.5 -4 V-9.5 A6.5 6.5 0 0 1 -1 -16 H1 A6.5 6.5 0 0 1 7.5 -9.5 V-4 Z" fill="#f4a3c0" />
      {shaded("rect", { x: -6.5, y: -25, width: 13, height: 10, rx: 3.5, fill: "#3a3550" })}
      <path d="M3 -24 q9 -5 3 8" stroke="#3a3550" strokeWidth={2.6} fill="none" strokeLinecap="round" />
    </g>
  );
}
function Phone() {
  return (
    <g>
      <rect x={-5.5} y={-9} width={11} height={19} rx={2.5} fill="#22252a" />
      <rect x={-4} y={-7} width={8} height={14} rx={1.5} fill="#8fe3dc" />
    </g>
  );
}

// ---------- the chibi ----------
type ChibiProps = {
  skin: string;
  hair: string;
  hairStyle: Hair;
  top?: Partial<OutfitPiece>;
  bottoms?: Partial<OutfitPiece>;
  shoes?: Partial<OutfitPiece>;
  hat?: OutfitPiece;
  accessory?: OutfitPiece;
  happy?: boolean;
  reach?: Reach;
  held?: Held;
  lying?: boolean;
  blinkDelay?: number;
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
  return (
    <>
      {shaded("path", { d: "M-60 -144 C-64 -194 -30 -212 2 -212 C34 -212 64 -192 60 -144 C52 -168 34 -178 14 -176 C4 -180 -6 -170 -10 -164 C-26 -176 -48 -168 -60 -144 Z", fill: color })}
      <rect x={26} y={-196} width={18} height={7} rx={3.5} fill="#ff8fb1" transform="rotate(-24 35 -192)" />
    </>
  );
}

function Chibi({ skin, hair, hairStyle, top, bottoms, shoes, hat, accessory, happy, reach, held, lying, blinkDelay = 0 }: ChibiProps) {
  const hoodie = top?.color ?? "#f4f3ef";
  const hoodieInk = top?.ink ?? "#8a8f8f";
  const pants = bottoms?.color ?? "#e9e7e1";
  const slipper = shoes?.color ?? "#ffffff";
  // Item goes in whichever hand isn't holding someone.
  const itemHand = reach === "right" ? { x: -45, y: -47 } : { x: 45, y: -47 };

  const arm = (side: -1 | 1) => {
    const reaching = (side === 1 && reach === "right") || (side === -1 && reach === "left");
    return reaching ? (
      <Fragment key={side}>
        {shaded("ellipse", { cx: 52 * side, cy: -70, rx: 24, ry: 11, fill: hoodie, transform: `rotate(${10 * side} ${52 * side} -70)` })}
        {shaded("circle", { cx: 74 * side, cy: -64, r: 8.5, fill: skin })}
      </Fragment>
    ) : (
      <Fragment key={side}>
        {shaded("ellipse", { cx: 40 * side, cy: -70, rx: 12, ry: 25, fill: hoodie, transform: `rotate(${-14 * side} ${40 * side} -70)` })}
        {shaded("circle", { cx: 45 * side, cy: -47, r: 8.5, fill: skin })}
      </Fragment>
    );
  };

  return (
    <g>
      {!lying && <ellipse cx={0} cy={2} rx={48} ry={8} fill="#0B0F10" opacity={0.12} filter="url(#sb-soft)" />}

      {/* left leg */}
      {shaded("rect", { x: -25, y: -46, width: 22, height: 40, rx: 10, fill: pants })}
      {shaded("ellipse", { cx: -16, cy: -6, rx: 18, ry: 9, fill: slipper })}
      {/* right leg (lifts during Pilates) */}
      <g>
        {lying && <animateTransform attributeName="transform" type="rotate" values="0 14 -46; -72 14 -46; -72 14 -46; 0 14 -46" keyTimes="0; 0.4; 0.6; 1" dur="2.2s" repeatCount="indefinite" />}
        {shaded("rect", { x: 3, y: -46, width: 22, height: 40, rx: 10, fill: pants })}
        {shaded("ellipse", { cx: 16, cy: -6, rx: 18, ry: 9, fill: slipper })}
        {shoes?.label && <text x={16} y={-3} fontSize={6} textAnchor="middle" fill={shoes.ink} fontWeight={800}>{shoes.label}</text>}
      </g>
      {shoes?.label && <text x={-16} y={-3} fontSize={6} textAnchor="middle" fill={shoes.ink} fontWeight={800}>{shoes.label}</text>}
      {bottoms?.label && <text x={-14} y={-32} fontSize={5} textAnchor="middle" fill={bottoms.ink} fontWeight={700}>{bottoms.label}</text>}

      {arm(-1)}
      {arm(1)}

      {/* hoodie body */}
      {shaded("rect", { x: -38, y: -102, width: 76, height: 64, rx: 28, fill: hoodie })}
      <rect x={-22} y={-62} width={44} height={16} rx={8} fill="#0B0F10" opacity={0.06} />
      <path d="M-9 -100 L-10 -84 M9 -100 L10 -84" stroke={hoodieInk} strokeWidth={2} strokeLinecap="round" opacity={0.7} />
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

      {/* held item, with the hand redrawn over it */}
      {held && (
        <g transform={`translate(${itemHand.x} ${itemHand.y - 14})`}>
          {/* CSS animation lives on an inner group so it doesn't override the SVG position transform */}
          <g className="held-item">{held === "matcha" ? <Matcha /> : held === "owala" ? <Owala /> : <Phone />}</g>
        </g>
      )}
      {held && shaded("circle", { cx: itemHand.x, cy: itemHand.y, r: 8.5, fill: skin })}

      {/* head */}
      <HairBack style={hairStyle} color={hair} />
      {shaded("circle", { cx: -57, cy: -140, r: 10, fill: skin })}
      {shaded("circle", { cx: 57, cy: -140, r: 10, fill: skin })}
      {shaded("circle", { cx: 0, cy: -148, r: 60, fill: skin })}
      <ellipse cx={-32} cy={-126} rx={11} ry={6.5} fill="#ff8fa3" opacity={happy ? 0.75 : 0.5} filter="url(#sb-soft)" />
      <ellipse cx={32} cy={-126} rx={11} ry={6.5} fill="#ff8fa3" opacity={happy ? 0.75 : 0.5} filter="url(#sb-soft)" />
      {happy ? (
        <g stroke="#2a2228" strokeWidth={3.2} fill="none" strokeLinecap="round">
          <path d="M-27 -138 Q-20 -147 -13 -138" />
          <path d="M13 -138 Q20 -147 27 -138" />
        </g>
      ) : (
        <g className="blink" style={{ animationDelay: `${blinkDelay}s` }}>
          <circle cx={-20} cy={-140} r={5.2} fill="#2a2228" />
          <circle cx={20} cy={-140} r={5.2} fill="#2a2228" />
          <circle cx={-18.4} cy={-141.8} r={1.6} fill="#fff" />
          <circle cx={21.6} cy={-141.8} r={1.6} fill="#fff" />
        </g>
      )}
      {happy ? (
        <g>
          <path d="M-9 -127 Q0 -126 9 -127 Q8 -114 0 -114 Q-8 -114 -9 -127 Z" fill="#2a2228" />
          <ellipse cx={0} cy={-117.5} rx={4.5} ry={2.6} fill="#ff8fa3" />
        </g>
      ) : (
        <path d="M-5 -124 Q0 -119.5 5 -124" stroke="#2a2228" strokeWidth={2} fill="none" strokeLinecap="round" />
      )}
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

// ---------- creatures ----------
function Dog() {
  return (
    <g>
      <ellipse cx={0} cy={2} rx={30} ry={5} fill="#0B0F10" opacity={0.12} filter="url(#sb-soft)" />
      {shaded("ellipse", { cx: -4, cy: -18, rx: 26, ry: 17, fill: "#e8b36a" })}
      {shaded("ellipse", { cx: -16, cy: -4, rx: 6, ry: 5, fill: "#e8b36a" })}
      {shaded("ellipse", { cx: 8, cy: -4, rx: 6, ry: 5, fill: "#e8b36a" })}
      <path className="wag" d="M-30 -24 Q-42 -34 -36 -42" stroke="#e8b36a" strokeWidth={6} strokeLinecap="round" fill="none" />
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

function Cat() {
  return (
    <g>
      <ellipse cx={0} cy={2} rx={24} ry={5} fill="#0B0F10" opacity={0.12} filter="url(#sb-soft)" />
      <path className="wag" d="M14 -10 Q36 -8 32 -32" stroke="#9aa3a6" strokeWidth={6} strokeLinecap="round" fill="none" />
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

/** An emotional support turkey, in a little service vest. */
function Turkey({ happy }: { happy?: boolean }) {
  const feathers = ["#c0532f", "#e8873a", "#f2b84b", "#e8873a", "#c0532f"];
  return (
    <g>
      <ellipse cx={0} cy={2} rx={30} ry={5} fill="#0B0F10" opacity={0.12} filter="url(#sb-soft)" />
      <g className="wag">
        {feathers.map((c, i) => shaded("ellipse", { cx: 0, cy: -56, rx: 11, ry: 30, fill: c, transform: `rotate(${(i - 2) * 28} 0 -26)` }, i))}
      </g>
      <path d="M-8 -6 V2 M8 -6 V2" stroke="#e8a33a" strokeWidth={3.5} strokeLinecap="round" />
      {shaded("ellipse", { cx: 0, cy: -24, rx: 22, ry: 20, fill: "#8a5a3c" })}
      {shaded("rect", { x: -17, y: -34, width: 34, height: 16, rx: 6, fill: "#14CFC4" })}
      <text x={0} y={-22.5} fontSize={8} fontWeight={800} textAnchor="middle" fill="#0B0F10">ESA</text>
      {shaded("circle", { cx: 0, cy: -52, r: 13, fill: "#b9876a" })}
      <path d="M-2 -48 L6 -46 L-2 -43 Z" fill="#f2b84b" />
      <path d="M-4 -44 Q-6 -34 -1 -34 Q2 -38 -1 -44 Z" fill="#e0475a" />
      {happy ? (
        <path d="M-8 -54 Q-5 -58 -2 -54 M2 -54 Q5 -58 8 -54" stroke="#2a2228" strokeWidth={2} fill="none" strokeLinecap="round" />
      ) : (
        <><circle cx={-5} cy={-55} r={2.2} fill="#2a2228" /><circle cx={5} cy={-55} r={2.2} fill="#2a2228" /></>
      )}
      <ellipse cx={-9} cy={-48} rx={3.4} ry={2} fill="#ff8fa3" opacity={0.6} />
      <ellipse cx={9} cy={-48} rx={3.4} ry={2} fill="#ff8fa3" opacity={0.6} />
    </g>
  );
}

function Heart({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path className="float-heart" d="M0 6 C-10 -2 -10 -10 -4 -10 C-1 -10 0 -7 0 -6 C0 -7 1 -10 4 -10 C10 -10 10 -2 0 6 Z" fill="#ff6f91" />
    </g>
  );
}

// ---------- looks ----------
type Look = { name: string; top: Partial<OutfitPiece>; bottoms: Partial<OutfitPiece>; shoes: Partial<OutfitPiece> };
const PARTNER_LOOKS: Look[] = [
  { name: "the pink lounge set", top: { color: "#ffd9e4", ink: "#d48aa0" }, bottoms: { color: "#f3efe8" }, shoes: { color: "#fff" } },
  { name: "a matcha-green matching set", top: { color: "#cfe6c6", ink: "#6f9a64", label: "MATCHA CLUB" }, bottoms: { color: "#cfe6c6" }, shoes: { color: "#fff" } },
  { name: "full Pilates black", top: { color: "#2b2b30", ink: "#9a9aa3", label: "Ω" }, bottoms: { color: "#2b2b30" }, shoes: { color: "#f6c9d5" } },
  { name: "the lilac sweatsuit", top: { color: "#e4dafc", ink: "#8f7bc7" }, bottoms: { color: "#e4dafc" }, shoes: { color: "#fff" } },
  { name: "a Pilates Princess crewneck", top: { color: "#fff4d6", ink: "#c9a24a", label: "PILATES PRINCESS" }, bottoms: { color: "#f3efe8" }, shoes: { color: "#fff" } },
  { name: "an oversized baby-blue hoodie", top: { color: "#cfe5f7", ink: "#6c93b8" }, bottoms: { color: "#f3efe8" }, shoes: { color: "#fff" } },
];
const FRIEND_LOOKS: Look[] = [
  { name: "", top: { color: "#ffe3a3", ink: "#b08a2b", label: "BFF" }, bottoms: { color: "#d9dde2" }, shoes: { color: "#fff" } },
  { name: "", top: { color: "#cde9ff", ink: "#5a86ad" }, bottoms: { color: "#3e4a5e" }, shoes: { color: "#fff" } },
  { name: "", top: { color: "#e7f6d5", ink: "#7aa35a" }, bottoms: { color: "#dcd6cc" }, shoes: { color: "#fff" } },
];
const SKINS = ["#f3cdb0", "#e0b08c", "#c98e6a", "#8d5a3b", "#f6d9c2", "#b5774f"];
const HAIRS = ["#3b2a22", "#7a4b2a", "#1f1a17", "#c99a5b", "#5a2e2e", "#2b2b2b"];

// ---------- layout ----------
type Kind = "main" | "partner" | "friend" | "creature" | "kid";
type Spec = { id: string; kind: Kind; role: string; label: string; s: number; homeX: number; idx: number; hairStyle: Hair; skin: string; hair: string };

function layout(profile: Profile) {
  const crew = crewOf(profile);
  const partners = crew.filter((m) => isPartner(m.role) && !isAnimal(m.role));
  const creatures = crew.filter((m) => isAnimal(m.role));
  const friends = crew.filter((m) => !partners.includes(m) && !creatures.includes(m));
  type Item = { kind: Kind; role: string; label: string; w: number; s: number };
  const items: Item[] = [
    ...partners.map((m) => ({ kind: "partner" as Kind, role: m.role, label: who(m), w: 108, s: 0.8 })),
    ...friends.map((m) => ({ kind: "friend" as Kind, role: m.role, label: who(m), w: 100, s: 0.76 })),
    ...creatures.map((m) => ({ kind: "creature" as Kind, role: m.role, label: who(m), w: 86, s: 1 })),
    ...Array.from({ length: Math.min(profile.family.kids, 4) }, (_, i) => ({ kind: "kid" as Kind, role: "kid", label: `kid #${i + 1}`, w: 64, s: 0.5 })),
  ];
  let left = 66, right = 66;
  const offs = items.map((it, i) => {
    if (i % 2 === 0) { const o = -(left + it.w / 2); left += it.w; return o; }
    const o = right + it.w / 2; right += it.w; return o;
  });
  const span = left + right + 70;
  const W = Math.max(380, span);
  const mainX = 35 + left + (W - span) / 2;
  const counters: Record<string, number> = {};
  const specs: Spec[] = items.map((it, i) => {
    const k = (counters[it.kind] = (counters[it.kind] ?? -1) + 1);
    const masc = /boyfriend|husband|hubby/i.test(it.role);
    const hairStyle: Hair = it.kind === "partner" ? (masc ? "short" : "bun") : it.kind === "kid" ? (k % 2 ? "pigtails" : "short") : k % 2 ? "messy" : "short";
    return {
      id: `${it.kind}-${k}`, kind: it.kind, role: it.role, label: it.label, s: it.s, homeX: mainX + offs[i], idx: k, hairStyle,
      skin: SKINS[(k * 2 + (it.kind === "friend" ? 1 : 0)) % SKINS.length], hair: HAIRS[(k + (it.kind === "friend" ? 3 : 0)) % HAIRS.length],
    };
  });
  // Pets live in the front row on the right; the Pilates mat is front-left. Skip spots where a creature already stands.
  const creatureXs = specs.filter((sp) => sp.kind === "creature").map((sp) => sp.homeX);
  const petSpots: number[] = [];
  for (let x = mainX + 84; petSpots.length < 4 && x < W + 400; x += 64) {
    if (creatureXs.some((c) => Math.abs(c - x) < 56)) continue;
    petSpots.push(x > W - 34 ? Math.max(34, W - 34 - (petSpots.length % 3) * 40) : x);
  }
  const matFeetX = 34 + 190 * 0.8; // she lies head-left from here, in front of everyone
  return { W, mainX, specs, petSpots, matFeetX };
}

// ---------- live state ----------
type ActorState = { x: number; dur: number; walking: boolean; lying: boolean; reach: Reach; held: Held; look: number; bubble?: string };

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pickW = <T,>(opts: [T, number][]) => {
  const total = opts.reduce((n, [, w]) => n + w, 0);
  let r = Math.random() * total;
  for (const [v, w] of opts) if ((r -= w) <= 0) return v;
  return opts[0][0];
};

export default function Avatar({ profile }: { profile: Profile }) {
  const { outfit, family } = profile;
  const { W, mainX, specs, petSpots, matFeetX } = useMemo(() => layout(profile), [profile]);
  const sig = specs.map((s) => `${s.id}:${s.role}`).join("|") + `@${W}`;

  const [st, setSt] = useState<Record<string, ActorState>>({});
  const stRef = useRef(st);
  stRef.current = st;
  const [feed, setFeed] = useState({ text: "Your world is quiet. Too quiet.", n: 0 });
  const [joy, setJoy] = useState<Record<string, number>>({});

  const actor = (s: Spec): ActorState =>
    st[s.id] ?? { x: s.homeX, dur: 0, walking: false, lying: false, reach: null, held: null, look: s.idx };

  // Behaviour loops. Restart whenever the crew changes.
  useEffect(() => {
    let alive = true;
    const timers: number[] = [];
    const sleep = (ms: number) => new Promise<void>((r) => { timers.push(window.setTimeout(r, ms)); });
    const say = (text: string) => alive && setFeed((f) => ({ text, n: f.n + 1 }));
    const set = (id: string, patch: Partial<ActorState>) =>
      alive && setSt((prev) => ({ ...prev, [id]: { ...(prev[id] ?? init(id)), ...patch } }));
    const byId = new Map(specs.map((s) => [s.id, s]));
    const init = (id: string): ActorState => {
      const s = byId.get(id)!;
      return { x: s.homeX, dur: 0, walking: false, lying: false, reach: null, held: null, look: s.idx };
    };
    // Reset positions to the (possibly new) home spots.
    setSt(Object.fromEntries(specs.map((s) => [s.id, init(s.id)])));

    const hands: Record<"left" | "right", string | null> = { left: null, right: null };
    let mat: string | null = null;
    const bubble = (id: string, b: string, ms = 2600) => {
      set(id, { bubble: b });
      timers.push(window.setTimeout(() => set(id, { bubble: undefined }), ms));
    };
    async function walkTo(id: string, x: number) {
      const cur = stRef.current[id]?.x ?? x;
      const dur = Math.min(3.2, Math.max(0.7, Math.abs(x - cur) / 95));
      set(id, { x, dur, walking: true });
      await sleep(dur * 1000);
      set(id, { walking: false });
    }
    const edge = (s: Spec) => (s.homeX < mainX ? -110 : W + 110);

    async function partner(s: Spec, i: number) {
      const name = s.label;
      const cap = name.charAt(0).toUpperCase() + name.slice(1);
      await sleep(1800 + i * 2600);
      while (alive) {
        const side: "left" | "right" = s.homeX < mainX ? "left" : "right";
        const freeSide = hands[side] ? (hands[side === "left" ? "right" : "left"] ? null : side === "left" ? "right" : "left") : side;
        const act = pickW<string>([
          ["hand", freeSide ? 3 : 0], ["matcha", 2], ["owala", 2], ["pilates", mat ? 0 : 2], ["outfit", 2], ["idle", 1.5],
        ]);
        if (act === "hand" && freeSide) {
          hands[freeSide] = s.id;
          const x = freeSide === "left" ? mainX - 74 - 74 * s.s : mainX + 74 + 74 * s.s;
          await walkTo(s.id, x);
          if (!alive) return;
          set(s.id, { reach: freeSide === "left" ? "right" : "left" });
          say(`${cap} grabbed your hand 🫶`);
          await sleep(rand(2800, 4600));
          set(s.id, { reach: null });
          hands[freeSide] = null;
          say(`${cap} let go. Playing it cool.`);
          await sleep(900);
          await walkTo(s.id, s.homeX);
        } else if (act === "matcha" || act === "owala") {
          say(act === "matcha" ? `${cap} went to grab a cheeky matcha 🍵` : `${cap} went to refill the Owala 💧`);
          await walkTo(s.id, edge(s));
          await sleep(rand(1600, 2800));
          set(s.id, { held: act });
          await walkTo(s.id, s.homeX);
          say(act === "matcha" ? `${cap} is back with an iced oat matcha. Obviously.` : `${cap} is back. Owala: full. Hydration: elite.`);
          bubble(s.id, act === "matcha" ? "🍵" : "💧");
        } else if (act === "pilates" && !mat) {
          mat = s.id;
          set(s.id, { held: null });
          say(`${cap} is heading to Pilates 🧘‍♀️`);
          await walkTo(s.id, matFeetX);
          if (!alive) return;
          set(s.id, { lying: true });
          say(`${cap} is doing Pilates. Do not disturb.`);
          await sleep(rand(6500, 9000));
          set(s.id, { lying: false });
          say(`${cap} finished Pilates and is glowing ✨`);
          bubble(s.id, "✨");
          mat = null;
          await sleep(700);
          await walkTo(s.id, s.homeX);
        } else if (act === "outfit") {
          say(`${cap} is changing fits. Again.`);
          await walkTo(s.id, edge(s));
          await sleep(rand(1400, 2400));
          const look = ((stRef.current[s.id]?.look ?? s.idx) + 1) % PARTNER_LOOKS.length;
          set(s.id, { look, held: null });
          await walkTo(s.id, s.homeX);
          say(`${cap} is back in ${PARTNER_LOOKS[look].name}.`);
          bubble(s.id, "💅");
        } else {
          bubble(s.id, pickW([["💭", 1], ["😌", 1], ["🎧", 1]]), 2200);
        }
        await sleep(rand(2600, 5200));
      }
    }

    async function friend(s: Spec, i: number) {
      const cap = s.label.charAt(0).toUpperCase() + s.label.slice(1);
      await sleep(3200 + i * 3100);
      while (alive) {
        const act = pickW<string>([["wave", 2], ["phone", 2], ["snack", 1.5], ["idle", 2]]);
        if (act === "wave") { bubble(s.id, "👋"); say(`${cap} waved at you.`); }
        else if (act === "phone") {
          set(s.id, { held: "phone" }); say(`${cap} is doomscrolling.`);
          await sleep(rand(4000, 7000)); set(s.id, { held: null });
        } else if (act === "snack") {
          say(`${cap} went to raid your fridge.`);
          await walkTo(s.id, edge(s)); await sleep(1800); await walkTo(s.id, s.homeX);
          bubble(s.id, "🍕"); say(`${cap} is back with your leftovers.`);
        }
        await sleep(rand(5000, 9000));
      }
    }

    async function creature(s: Spec, i: number) {
      const cap = s.label.charAt(0).toUpperCase() + s.label.slice(1);
      await sleep(2400 + i * 1900);
      while (alive) {
        const act = pickW<string>([["strut", 2], ["gobble", 1.5]]);
        if (act === "strut") { await walkTo(s.id, s.homeX + rand(-36, 36)); await sleep(800); await walkTo(s.id, s.homeX); }
        else { bubble(s.id, isTurkey(s.role) ? "gobble" : "🫶"); say(isTurkey(s.role) ? `${cap} gobbled. Very supportive.` : `${cap} is providing emotional support.`); }
        await sleep(rand(3500, 7000));
      }
    }

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) {
      specs.filter((s) => s.kind === "partner").forEach((s, i) => partner(s, i));
      specs.filter((s) => s.kind === "friend").forEach((s, i) => friend(s, i));
      specs.filter((s) => s.kind === "creature").forEach((s, i) => creature(s, i));
    }
    return () => { alive = false; timers.forEach(clearTimeout); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  const tap = (id: string, line?: string) => {
    setJoy((j) => ({ ...j, [id]: (j[id] ?? 0) + 1 }));
    window.setTimeout(() => setJoy((j) => { const n = { ...j }; delete n[`${id}:on`]; return n; }), 1300);
    setJoy((j) => ({ ...j, [`${id}:on`]: 1 }));
    if (line) setFeed((f) => ({ text: line, n: f.n + 1 }));
  };
  const happy = (id: string) => !!joy[`${id}:on`];

  // Main character's hands follow whoever's holding them.
  const held = specs.filter((s) => actor(s).reach);
  const mainReach: Reach = held.some((s) => actor(s).x < mainX) ? "left" : held.some((s) => actor(s).x > mainX) ? "right" : null;
  const someoneOnMat = specs.some((s) => actor(s).lying);

  const renderActor = (s: Spec) => {
    const a = actor(s);
    const look = s.kind === "partner" ? PARTNER_LOOKS[a.look % PARTNER_LOOKS.length] : s.kind === "friend" ? FRIEND_LOOKS[s.idx % FRIEND_LOOKS.length] : undefined;
    const y = a.lying ? FRONT : GROUND;
    const isHappy = happy(s.id) || !!a.reach;
    const onTap = () =>
      tap(s.id, s.kind === "partner" ? `${s.label.charAt(0).toUpperCase() + s.label.slice(1)} loves when you do that.` : s.kind === "creature" ? "Emotional support: delivered." : undefined);
    return (
      <g key={s.id} className="actor" style={{ transform: `translate(${a.x}px, ${y}px)`, transition: `transform ${a.dur}s ease-in-out` }} onClick={onTap} role="button" aria-label={s.label}>
        <g className={a.walking ? "walk" : ""}>
          <g key={joy[s.id] ?? 0} className={happy(s.id) ? "jump" : ""}>
            {s.kind === "creature" ? (
              isTurkey(s.role) ? <Turkey happy={isHappy} /> : <text y={-4} fontSize={34} textAnchor="middle">🐾</text>
            ) : (
              <g transform={a.lying ? `translate(0 ${-58 * s.s}) rotate(-90) scale(${s.s})` : `scale(${s.s})`}>
                <Chibi
                  skin={s.skin} hair={s.hair} hairStyle={s.hairStyle}
                  top={s.kind === "kid" ? { color: ["#ffd38a", "#bfe8c8", "#ffc7d6", "#cfe5f7"][s.idx % 4], ink: "#9a8a6a" } : look?.top}
                  bottoms={s.kind === "kid" ? { color: "#dfe7f2" } : look?.bottoms}
                  shoes={look?.shoes}
                  happy={isHappy} reach={a.reach} held={a.held} lying={a.lying} blinkDelay={s.idx * 0.7 + 1}
                />
              </g>
            )}
            {a.bubble && !a.lying && (
              <g transform={`translate(${s.kind === "creature" ? 22 : 58 * s.s} ${s.kind === "creature" ? -96 : -262 * s.s})`}><g className="pop-in">
                <rect x={-17} y={-15} width={a.bubble.length > 3 ? 50 : 34} height={26} rx={13} fill="#fff" stroke="#e3e8e8" />
                <text x={a.bubble.length > 3 ? 8 : 0} y={4} fontSize={a.bubble.length > 3 ? 10 : 15} fontWeight={700} textAnchor="middle" fill="#08776F">{a.bubble}</text>
              </g></g>
            )}
          </g>
        </g>
      </g>
    );
  };

  const standing = specs.filter((s) => !actor(s).lying);
  const lying = specs.filter((s) => actor(s).lying);

  return (
    <div className="world">
      <svg viewBox={`0 0 ${W} 320`} className="avatar-svg" role="img" aria-label="Your Shady Bid persona and crew">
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
          <clipPath id="sb-room"><rect x={0} y={0} width={W} height={320} rx={22} /></clipPath>
        </defs>

        <g clipPath="url(#sb-room)">
          {/* room */}
          <rect x={0} y={0} width={W} height={320} fill="url(#sb-wall)" />
          <rect x={0} y={240} width={W} height={80} fill="url(#sb-floor)" />
          <rect x={28} y={30} width={84} height={70} rx={10} fill="#fff" opacity={0.9} />
          <rect x={34} y={36} width={72} height={58} rx={6} fill="#cdeee9" />
          <path d="M70 36 V94 M34 65 H106" stroke="#fff" strokeWidth={3} />
          <ellipse cx={mainX} cy={GROUND + 6} rx={Math.min(W * 0.42, 220)} ry={22} fill="#14CFC4" opacity={0.16} />
          <g transform={`translate(${W - 34} 246)`}>
            {shaded("ellipse", { cx: -8, cy: -40, rx: 9, ry: 20, fill: "#7cc49a", transform: "rotate(-24 -8 -40)" })}
            {shaded("ellipse", { cx: 8, cy: -44, rx: 9, ry: 22, fill: "#6ab88b", transform: "rotate(18 8 -44)" })}
            {shaded("rect", { x: -16, y: -22, width: 32, height: 26, rx: 8, fill: "#f7f2ea" })}
          </g>

          {/* back row: everyone standing */}
          {standing.filter((s) => actor(s).x < mainX - 1).map(renderActor)}
          <g className="actor" transform={`translate(${mainX} ${GROUND})`} onClick={() => tap("main", "You. Iconic.")} role="button" aria-label="You">
            <g key={joy.main ?? 0} className={happy("main") ? "jump" : "breathe"}>
              <Chibi
                skin="#f0c6a4" hair="#2b211c" hairStyle="messy"
                top={outfit.top} bottoms={outfit.bottoms} shoes={outfit.shoes} hat={outfit.hat} accessory={outfit.accessory}
                happy={happy("main") || !!mainReach} reach={mainReach}
              />
            </g>
          </g>
          {standing.filter((s) => actor(s).x >= mainX - 1).map(renderActor)}
          {held.map((s) => (
            <Heart key={`h-${s.id}`} x={(actor(s).x + mainX) / 2} y={GROUND - 132} size={1.1} />
          ))}

          {/* front row: Pilates mat + pets */}
          {someoneOnMat && <rect className="pop-in" x={matFeetX - 205 * 0.8} y={FRONT - 4} width={205 * 0.8 + 26} height={10} rx={5} fill="#c9b8f0" />}
          {lying.map(renderActor)}
          {family.pets.slice(0, 4).map((pet, i) => {
            const id = `pet-${i}`;
            return (
              <g key={id} className="actor" transform={`translate(${petSpots[i]} ${FRONT})`} onClick={() => tap(id)} role="button" aria-label="pet">
                <g key={joy[id] ?? 0} className={happy(id) ? "jump" : ""}>
                  {pet === "🐕" ? <Dog /> : pet === "🐈" ? <Cat /> : pet === "🦃" ? <Turkey happy={happy(id)} /> : <text y={-2} fontSize={30} textAnchor="middle">{pet}</text>}
                </g>
              </g>
            );
          })}
        </g>

        {profile.zodiac && <text x={W - 28} y={36} fontSize={20} fill="#08776F" textAnchor="end">{profile.zodiac.split(" ")[0]}</text>}
        {profile.emojis && <text x={W - 28} y={64} fontSize={18} textAnchor="end">{profile.emojis}</text>}
      </svg>
      {specs.length > 0 && (
        <div className="world-feed" aria-live="polite">
          <span className="pulse-dot live" />
          <span key={feed.n} className="feed-text">{feed.text}</span>
        </div>
      )}
      <p className="world-hint">Tap anyone.</p>
    </div>
  );
}
