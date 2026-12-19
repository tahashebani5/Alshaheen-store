const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const shapes: Record<string, React.ReactNode> = {
  flowers: (
    <>
      <circle cx="24" cy="16" r="6" />
      <circle cx="16" cy="20" r="5" />
      <circle cx="32" cy="20" r="5" />
      <path d="M14 26l10 18 10-18M19 34h10" />
    </>
  ),
  engage: (
    <>
      <circle cx="24" cy="30" r="12" />
      <path d="M18 12l6-6 6 6-6 6z" />
    </>
  ),
  grad: <path d="M4 18l20-9 20 9-20 9zM12 22v10c4 4 20 4 24 0V22M44 18v12" />,
  baby: (
    <>
      <ellipse cx="24" cy="16" rx="10" ry="12" />
      <path d="M24 28l-2 3h4zM24 31c-3 5 3 8 0 13" />
    </>
  ),
  choco: (
    <>
      <rect x="8" y="12" width="32" height="26" rx="3" />
      <path d="M8 21h32M8 29h32M19 12v26M29 12v26" />
    </>
  ),
  pack: <path d="M10 16h28l-2 26H12zM18 16c0-8 12-8 12 0" />,
  gift: (
    <>
      <rect x="8" y="18" width="32" height="24" rx="2" />
      <path d="M6 12h36v6H6zM24 12v30M24 12c-4-8-14-6-10 0M24 12c4-8 14-6 10 0" />
    </>
  ),
};

export function CategoryIcon({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" {...base} style={{ color: "#c2185b" }}>
      {shapes[id] ?? shapes.gift}
    </svg>
  );
}

export function Check() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" {...base} stroke="#2e8b57" strokeWidth={2.4}>
      <path d="M4 10l4 4 8-8" />
    </svg>
  );
}

export function Pin() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" {...base} stroke="#c8a14a" strokeWidth={2}>
      <path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export function Clock() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" {...base} stroke="#c8a14a" strokeWidth={2}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function Phone() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" {...base} stroke="#c8a14a" strokeWidth={2}>
      <path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
    </svg>
  );
}
