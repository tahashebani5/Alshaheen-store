import Art from "./Art";

function Butterfly({ x, y, s, r, c }: { x: number; y: number; s: number; r: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${r})`}>
      <path d="M0 0C-30-34-52-6-30 10C-46 26-20 40 0 6Z" fill={c} />
      <path d="M0 0C30-34 52-6 30 10C46 26 20 40 0 6Z" fill={c} opacity={0.8} />
      <path d="M0-10v24" stroke="#fbe8ee" strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

/** The gift box, bouquet and butterflies in the top section. `tag` is the featured deal price. */
export default function HeroArt({ tag }: { tag: string | null }) {
  return (
    <svg viewBox="0 0 520 440" aria-hidden="true" style={{ width: "100%", height: "auto" }}>
      <circle cx="300" cy="230" r="196" fill="#3a2140" />
      <circle cx="300" cy="230" r="146" fill="#452a4c" />
      <circle cx="64" cy="120" r="3" fill="#c8a14a" />
      <circle cx="470" cy="70" r="4" fill="#c8a14a" />
      <circle cx="500" cy="300" r="3" fill="#f6a3b8" />
      <circle cx="40" cy="250" r="2.5" fill="#f6a3b8" />
      <rect x="0" y="404" width="520" height="40" fill="#1d0e21" />
      <svg x="330" y="290" width="124" height="105" viewBox="0 0 200 170">
        <Art kind="box" a="#ecd49b" b="#2b1630" />
      </svg>
      <svg x="8" y="150" width="300" height="255" viewBox="0 0 200 170">
        <Art kind="box" a="#ffffff" b="#c2185b" />
      </svg>
      <svg x="168" y="20" width="380" height="323" viewBox="0 0 200 170">
        <Art kind="bouquet" paper="#ffffff" a="#e8436f" b="#f6a3b8" />
      </svg>
      {tag && (
        <g transform="translate(396 316) rotate(8)">
          <path d="M0 0h72l12 16-12 16H0z" fill="#ecd49b" />
          <circle cx="72" cy="16" r="3" fill="#2b1630" />
          <text x="34" y="22" textAnchor="middle" fontWeight="700" fontSize="15" fill="#3b2312" fontFamily="var(--font-plex), sans-serif">
            {tag}
          </text>
        </g>
      )}
      <Butterfly x={120} y={110} s={1.3} r={-14} c="#f6a3b8" />
      <Butterfly x={70} y={50} s={0.75} r={-20} c="#c8a14a" />
      <Butterfly x={470} y={150} s={0.55} r={18} c="#fbe8ee" />
    </svg>
  );
}
