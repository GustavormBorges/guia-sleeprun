import { DesenhoDoPeao } from "./Peao";

/** Marca do Guia: um peão no quadrado. O cavalo dourado é do Krikor, e este site não é oficial. */
export function Logo({ tamanho = 30 }: { tamanho?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={tamanho} height={tamanho} aria-hidden="true" className="shrink-0">
      <path fill="var(--card-alto)" d="M0 0h32v32H0z" />
      <g fill="var(--foreground)" transform="translate(4 4)">
        <DesenhoDoPeao />
      </g>
    </svg>
  );
}
