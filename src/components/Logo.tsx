/** Marca do Guia: um peão no quadrado. O cavalo dourado é do Krikor, e este site não é oficial. */
export function Logo({ tamanho = 30 }: { tamanho?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={tamanho} height={tamanho} aria-hidden="true" className="shrink-0">
      <path fill="var(--card-alto)" d="M0 0h32v32H0z" />
      <g fill="var(--foreground)" transform="translate(4 4)">
        <circle cx="12" cy="5.2" r="3.6" />
        <path d="M8.6 9.6h6.8l-1.3 2.2c1.6 1.9 2.4 4.2 2.6 6.6H7.3c.2-2.4 1-4.7 2.6-6.6z" />
        <rect x="5.5" y="19.2" width="13" height="3.3" rx="1" />
      </g>
    </svg>
  );
}
