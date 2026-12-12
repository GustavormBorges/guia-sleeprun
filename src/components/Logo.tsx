/** Lua sobre um tabuleiro: "sleep" + xadrez. O mesmo desenho do ícone da aba. */
export function Logo({ tamanho = 30 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <rect width="64" height="64" rx="14" fill="#f0b84a" />
      <g fill="#0a0d12" opacity="0.14">
        <rect x="16" y="0" width="16" height="16" />
        <rect x="48" y="0" width="16" height="16" />
        <rect x="0" y="16" width="16" height="16" />
        <rect x="32" y="16" width="16" height="16" />
        <rect x="16" y="32" width="16" height="16" />
        <rect x="48" y="32" width="16" height="16" />
        <rect x="0" y="48" width="16" height="16" />
        <rect x="32" y="48" width="16" height="16" />
      </g>
      <circle cx="32" cy="32" r="17" fill="#0a0d12" />
      <circle cx="39" cy="27" r="15" fill="#f0b84a" />
    </svg>
  );
}
