import type { ArtKind } from "@/lib/types";

interface ArtProps {
  kind: ArtKind | string;
  paper?: string;
  a?: string;
  b?: string;
}

const shade = (o: number) => ({ fill: "#000", opacity: o });

function Rose({ x, y, r, f, hl = "#fff" }: { x: number; y: number; r: number; f: string; hl?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={f} />
      <circle cx={x + r * 0.15} cy={y - r * 0.1} r={r * 0.62} {...shade(0.08)} />
      <path
        d={`M${x - r * 0.45} ${y}a${r * 0.45} ${r * 0.45} 0 1 1 ${r * 0.9} 0`}
        fill="none"
        stroke={hl}
        strokeOpacity={0.5}
        strokeWidth={r * 0.14}
        strokeLinecap="round"
      />
    </g>
  );
}

function Cone({ paper, bow = "#c2185b", knot = "#9c0f48" }: { paper: string; bow?: string; knot?: string }) {
  return (
    <>
      <path d="M52 88L100 160L148 88Q100 104 52 88Z" fill={paper} />
      <path d="M100 160L148 88Q128 96 112 98Z" {...shade(0.13)} />
      <path d="M60 90L100 150L92 98Z" fill="#fff" opacity={0.18} />
      <path d="M84 128q16 8 32 0l-2 8q-14 6-28 0z" fill={bow} />
      <path d="M100 132l-18 16 6 2 12-14 12 14 6-2z" fill={knot} />
    </>
  );
}

function Leaves() {
  return (
    <>
      <path d="M56 70c-6-22 6-34 18-30-2 14-8 24-18 30z" fill="#6f8a5e" />
      <path d="M146 72c8-20-2-34-16-32 0 14 6 26 16 32z" fill="#5d784d" />
      <path d="M42 76c-6-12 0-22 12-22 0 10-4 18-12 22z" fill="#86a173" />
    </>
  );
}

function Bouquet({ paper, a, b }: { paper: string; a: string; b: string }) {
  return (
    <>
      <Leaves />
      <Rose x={104} y={52} r={19} f={b} />
      <Rose x={78} y={62} r={17} f={a} />
      <Rose x={128} y={66} r={16} f="#fff2f5" hl="#e8436f" />
      <Rose x={66} y={84} r={13} f={a} />
      <Rose x={140} y={88} r={13} f={b} />
      <Rose x={90} y={82} r={16} f={a} />
      <Rose x={116} y={84} r={17} f={b} />
      <Cone paper={paper} />
    </>
  );
}

function GiftBox({ a, b }: { a: string; b: string }) {
  return (
    <>
      <rect x="46" y="80" width="108" height="76" rx="4" fill={a} />
      <rect x="100" y="80" width="54" height="76" {...shade(0.1)} />
      <rect x="40" y="64" width="120" height="22" rx="4" fill={a} />
      <rect x="40" y="80" width="120" height="6" {...shade(0.12)} />
      <rect x="40" y="64" width="120" height="4" rx="2" fill="#fff" opacity={0.25} />
      <rect x="92" y="64" width="16" height="92" fill={b} />
      <rect x="100" y="64" width="8" height="92" {...shade(0.14)} />
      <path d="M100 64C80 30 52 40 64 58C70 66 88 66 100 64Z" fill={b} />
      <path d="M100 64C120 30 148 40 136 58C130 66 112 66 100 64Z" fill={b} />
      <path d="M100 64C120 30 148 40 136 58C130 66 112 66 100 64Z" {...shade(0.15)} />
      <path d="M100 64C86 44 70 46 72 54" fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={3} strokeLinecap="round" />
      <circle cx="100" cy="64" r="8" fill={b} />
      <circle cx="100" cy="64" r="8" {...shade(0.2)} />
    </>
  );
}

const Shadow = ({ rx = 62, cy = 160 }: { rx?: number; cy?: number }) => (
  <ellipse cx="100" cy={cy} rx={rx} ry="6" fill="#2b1630" opacity={0.14} />
);

/** Simple drawing of a gift item, shown until the owner uploads a real photo. */
export default function Art({ kind, paper = "#ffffff", a = "#e8436f", b = "#f6a3b8" }: ArtProps) {
  let body: React.ReactNode;
  switch (kind) {
    case "choco":
      body = (
        <>
          <Shadow />
          {[
            [80, 60, 15, "#c8a14a"], [104, 50, 16, "#5d3a1a"], [126, 62, 15, "#c8a14a"], [68, 82, 13, "#5d3a1a"],
            [92, 78, 15, "#f1e3c3"], [116, 82, 15, "#c8a14a"], [138, 86, 12, "#5d3a1a"],
          ].map(([x, y, r, f]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r={r} fill={f as string} />
              <path d={`M${(x as number) - 6} ${(y as number) - 6}a7 7 0 0 1 10-2`} stroke="#fff" strokeOpacity={0.6} strokeWidth={2.4} fill="none" strokeLinecap="round" />
            </g>
          ))}
          <Cone paper={paper} bow="#c8a14a" knot="#a8843a" />
        </>
      );
      break;
    case "box":
      body = (
        <>
          <Shadow rx={66} />
          <GiftBox a={a} b={b} />
        </>
      );
      break;
    case "balloon":
      body = (
        <>
          <ellipse cx="90" cy="160" rx="62" ry="6" fill="#2b1630" opacity={0.14} />
          <path d="M138 78q-6 30 -30 42" fill="none" stroke="#6d5872" strokeWidth={1.5} />
          <ellipse cx="142" cy="46" rx="26" ry="31" fill={b} />
          <ellipse cx="150" cy="46" rx="16" ry="27" {...shade(0.08)} />
          <path d="M128 32a16 18 0 0 1 10-10" fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={4} strokeLinecap="round" />
          <path d="M138 76l4 5 4-5z" fill={b} />
          <g transform="translate(-14 26) scale(.95)">
            <GiftBox a={a} b={b} />
          </g>
        </>
      );
      break;
    case "basket":
      body = (
        <>
          <Shadow rx={66} />
          <path d="M50 92Q100 4 150 92" fill="none" stroke="#a8763e" strokeWidth={7} />
          {[
            [56, 54, "#e53935", -12, 64], [76, 62, "#ffffff", -6, 84], [94, 50, "#5d3a1a", 0, 102],
            [112, 62, "#e53935", 6, 120], [130, 56, "#ffffff", 12, 138],
          ].map(([x, y, f, r, c]) => (
            <rect key={x as number} x={x as number} y={y as number} width="16" height="48" rx="3" fill={f as string} transform={`rotate(${r} ${c} 100)`} />
          ))}
          <path d="M40 92h120l-14 64H54z" fill="#c8945a" />
          <path d="M100 92h60l-14 64h-46z" {...shade(0.1)} />
          <path d="M47 110h106M50 124h100M53 138h94" stroke="#8c6234" strokeWidth={2} />
          <rect x="36" y="88" width="128" height="10" rx="5" fill="#b07f47" />
          <path d="M92 96l-12 18h8l12-12 12 12h8l-12-18z" fill={b} />
        </>
      );
      break;
    case "bag":
      body = (
        <>
          <Shadow rx={56} />
          <path d="M78 60q0-30 22-30q22 0 22 30" fill="none" stroke="#c8a14a" strokeWidth={4} />
          <rect x="54" y="58" width="92" height="98" rx="3" fill={a} />
          <path d="M100 58h46v98h-46z" {...shade(0.07)} />
          <text x="100" y="114" textAnchor="middle" fontFamily="var(--font-ruqaa), serif" fontSize="26" fill={b}>
            الشاهين
          </text>
          <path d="M84 124h32" stroke="#c8a14a" strokeWidth={2} />
        </>
      );
      break;
    case "tray":
      body = (
        <>
          <ellipse cx="100" cy="150" rx="84" ry="10" fill="#2b1630" opacity={0.14} />
          <ellipse cx="100" cy="134" rx="80" ry="22" fill="#c8a14a" />
          <ellipse cx="100" cy="130" rx="72" ry="18" fill="#e6c97a" />
          <rect x="42" y="98" width="30" height="30" rx="3" fill="#fff" />
          <rect x="42" y="98" width="30" height="8" fill={b} />
          <rect x="128" y="98" width="30" height="30" rx="3" fill="#fff" />
          <rect x="128" y="98" width="30" height="8" fill={b} />
          <rect x="80" y="84" width="40" height="40" rx="6" fill="#7a1240" />
          <rect x="80" y="84" width="40" height="14" rx="6" fill="#9c0f48" />
          <circle cx="100" cy="78" r="11" fill="none" stroke="#e6c97a" strokeWidth={5} />
          <path d="M95 66l5-8 5 8z" fill="#fff" />
          <Rose x={58} y={90} r={10} f={b} />
          <Rose x={142} y={90} r={10} f={a} />
        </>
      );
      break;
    case "ribbon":
      body = (
        <>
          <ellipse cx="96" cy="152" rx="64" ry="6" fill="#2b1630" opacity={0.14} />
          <path d="M120 100q44-10 32 28q-8 26 22 26" fill="none" stroke={a} strokeWidth={12} strokeLinecap="round" />
          <ellipse cx="86" cy="132" rx="38" ry="14" fill={a} />
          <ellipse cx="86" cy="132" rx="38" ry="14" {...shade(0.2)} />
          <rect x="48" y="72" width="76" height="60" fill={a} />
          <rect x="86" y="72" width="38" height="60" {...shade(0.12)} />
          <ellipse cx="86" cy="72" rx="38" ry="14" fill={a} />
          <ellipse cx="86" cy="72" rx="38" ry="14" fill="#fff" opacity={0.2} />
          <ellipse cx="86" cy="72" rx="12" ry="5" fill="#fff" />
        </>
      );
      break;
    case "combo":
      body = (
        <>
          <ellipse cx="100" cy="162" rx="80" ry="6" fill="#2b1630" opacity={0.16} />
          <g transform="translate(-14 54) scale(.66)">
            <GiftBox a="#ffffff" b="#5d3a1a" />
          </g>
          <g transform="translate(58 4) scale(.82)">
            <Bouquet paper={paper} a={a} b={b} />
          </g>
        </>
      );
      break;
    default:
      body = (
        <>
          <Shadow cy={162} rx={58} />
          <Bouquet paper={paper} a={a} b={b} />
        </>
      );
  }
  return (
    <svg viewBox="0 0 200 170" aria-hidden="true" className="art">
      {body}
    </svg>
  );
}
