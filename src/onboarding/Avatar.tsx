import type { OutfitPiece, Profile } from "./types";

type FigureProps = {
  x: number;
  s: number;
  skin: string;
  hair: string;
  longHair?: boolean;
  top?: Partial<OutfitPiece>;
  bottoms?: Partial<OutfitPiece>;
  shoes?: Partial<OutfitPiece>;
  hat?: OutfitPiece;
  accessory?: OutfitPiece;
  className?: string;
};

const GROUND = 300;

function Figure({ x, s, skin, hair, longHair, top, bottoms, shoes, hat, accessory, className }: FigureProps) {
  const shirt = top?.color ?? "#5b7a77";
  const pants = bottoms?.color ?? "#2f4a6b";
  const shoe = shoes?.color ?? "#eef3f2";
  return (
    <g className={className} transform={`translate(${x} ${GROUND}) scale(${s})`}>
      {/* shoes */}
      <ellipse cx={-13} cy={-5} rx={14} ry={6} fill={shoe} stroke="#0003" />
      <ellipse cx={13} cy={-5} rx={14} ry={6} fill={shoe} stroke="#0003" />
      {shoes?.label && (
        <>
          <text x={-13} y={-2.5} fontSize={6} textAnchor="middle" fill={shoes.ink} fontWeight={700}>{shoes.label}</text>
          <text x={13} y={-2.5} fontSize={6} textAnchor="middle" fill={shoes.ink} fontWeight={700}>{shoes.label}</text>
        </>
      )}
      {/* legs */}
      <rect x={-20} y={-82} width={17} height={76} rx={6} fill={pants} />
      <rect x={3} y={-82} width={17} height={76} rx={6} fill={pants} />
      {bottoms?.label && <text x={11} y={-60} fontSize={4.5} textAnchor="middle" fill={bottoms.ink} fontWeight={700}>{bottoms.label}</text>}
      {/* arms */}
      <rect x={-45} y={-148} width={14} height={62} rx={7} fill={shirt} />
      <rect x={31} y={-148} width={14} height={62} rx={7} fill={shirt} />
      <circle cx={-38} cy={-84} r={7} fill={skin} />
      <circle cx={38} cy={-84} r={7} fill={skin} />
      {/* torso */}
      <rect x={-32} y={-152} width={64} height={78} rx={14} fill={shirt} />
      {top?.label && (
        <text x={0} y={-112} fontSize={top.label.length > 8 ? 7.5 : 12} textAnchor="middle" fill={top.ink} fontWeight={800} letterSpacing={0.5}>
          {top.label}
        </text>
      )}
      {/* neck + head */}
      <rect x={-7} y={-164} width={14} height={14} fill={skin} />
      {longHair && <rect x={-28} y={-200} width={56} height={52} rx={18} fill={hair} />}
      <circle cx={0} cy={-187} r={26} fill={skin} />
      <path d="M-27 -190 Q-26 -218 0 -217 Q26 -218 27 -190 Q18 -206 0 -204 Q-18 -206 -27 -190Z" fill={hair} />
      <circle cx={-9} cy={-188} r={2.6} fill="#132" />
      <circle cx={9} cy={-188} r={2.6} fill="#132" />
      <path d="M-8 -176 Q0 -169 8 -176" stroke="#132" strokeWidth={2.2} fill="none" strokeLinecap="round" />
      {/* accessories */}
      {accessory?.kind === "glasses" && (
        <g>
          <rect x={-18} y={-194} width={15} height={10} rx={3} fill={accessory.color} />
          <rect x={3} y={-194} width={15} height={10} rx={3} fill={accessory.color} />
          <line x1={-3} y1={-190} x2={3} y2={-190} stroke={accessory.color} strokeWidth={2} />
        </g>
      )}
      {accessory?.kind === "watch" && (
        <g>
          <rect x={-46} y={-100} width={16} height={8} rx={2} fill={accessory.color} />
          <circle cx={-38} cy={-96} r={3} fill={accessory.ink} />
        </g>
      )}
      {accessory?.kind === "bag" && (
        <g>
          <path d="M-28 -150 L40 -100" stroke={accessory.color} strokeWidth={3} />
          <rect x={34} y={-112} width={28} height={24} rx={4} fill={accessory.color} />
          <text x={48} y={-96} fontSize={8} textAnchor="middle" fill={accessory.ink} fontWeight={800}>{accessory.label}</text>
        </g>
      )}
      {accessory?.kind === "chain" && (
        <g>
          <rect x={-29} y={-188} width={5} height={10} rx={2.5} fill="#fff" stroke="#0002" />
          <rect x={24} y={-188} width={5} height={10} rx={2.5} fill="#fff" stroke="#0002" />
        </g>
      )}
      {hat && (
        <g>
          <path d="M-27 -196 Q-26 -226 0 -226 Q26 -226 27 -196Z" fill={hat.color} />
          <rect x={-4} y={-200} width={42} height={6} rx={3} fill={hat.color} />
          <text x={0} y={-206} fontSize={hat.label.length > 4 ? 7 : 10} textAnchor="middle" fill={hat.ink} fontWeight={800}>{hat.label}</text>
        </g>
      )}
    </g>
  );
}

const KID_TOPS = ["#ffb84d", "#7bd389", "#ff7aa8"];

export default function Avatar({ profile }: { profile: Profile }) {
  const { outfit, family } = profile;
  const kidsX = [292, 338, 36];
  const petX = [240, 132, 60];
  return (
    <svg viewBox="0 0 380 320" className="avatar-svg" role="img" aria-label="Your Shady Bid persona">
      <defs>
        <radialGradient id="halo" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#14CFC4" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#E9FBF9" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={190} cy={170} r={150} fill="url(#halo)" />
      <ellipse cx={190} cy={GROUND + 2} rx={170} ry={10} fill="#0B0F1012" />

      {family.partner && (
        <Figure className="pop-in" x={100} s={0.9} skin="#e8b896" hair="#6b3b1f" longHair top={{ color: "#c46ab8" }} bottoms={{ color: "#333a4a" }} shoes={{ color: "#fff" }} />
      )}
      {Array.from({ length: Math.min(family.kids, 3) }).map((_, i) => (
        <Figure key={i} className="pop-in" x={kidsX[i]} s={0.52} skin="#f0c4a0" hair={i % 2 ? "#3a2412" : "#d9a441"} longHair={i % 2 === 1} top={{ color: KID_TOPS[i] }} bottoms={{ color: "#3f5f8f" }} />
      ))}

      <Figure
        x={190}
        s={1}
        skin="#d9a27c"
        hair="#2b1d14"
        top={outfit.top}
        bottoms={outfit.bottoms}
        shoes={outfit.shoes}
        hat={outfit.hat}
        accessory={outfit.accessory}
      />

      {family.pets.map((pet, i) => (
        <text key={i} className="pop-in" x={petX[i]} y={GROUND - 2} fontSize={34} textAnchor="middle">{pet}</text>
      ))}
      {family.kids > 3 && <text x={350} y={GROUND - 120} fontSize={14} fill="#08776F" fontWeight={700}>+{family.kids - 3}</text>}

      {profile.zodiac && (
        <text x={16} y={30} fontSize={22} fill="#08776F">{profile.zodiac.split(" ")[0]}</text>
      )}
      {profile.emojis && (
        <text x={364} y={30} fontSize={20} textAnchor="end">{profile.emojis}</text>
      )}
    </svg>
  );
}
