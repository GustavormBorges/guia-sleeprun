/** Peão em SVG do tamanho da letra: em pé ou de cabeça para baixo, girando na troca. */
export function Peao({ emPe }: { emPe: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="inline-block h-[1.3em] w-[0.95em] align-[-0.28em] transition-transform duration-500 [transition-timing-function:var(--ease-saida)] motion-reduce:transition-none"
      style={{ transform: emPe ? "rotate(0deg)" : "rotate(180deg)" }}
      fill="currentColor"
    >
      <circle cx="12" cy="5.2" r="3.6" />
      <path d="M8.6 9.6h6.8l-1.3 2.2c1.6 1.9 2.4 4.2 2.6 6.6H7.3c.2-2.4 1-4.7 2.6-6.6z" />
      <rect x="5.5" y="19.2" width="13" height="3.3" rx="1" />
    </svg>
  );
}
