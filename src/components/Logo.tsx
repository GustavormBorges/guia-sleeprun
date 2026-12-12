import { LOGO_PNG } from "./logo-dados";

/** Símbolo do cavalo (dourado sobre azul-petróleo), o mesmo do ícone da aba. */
export function Logo({ tamanho = 30 }: { tamanho?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- imagem embutida (data URI), não há o que otimizar
    <img
      src={LOGO_PNG}
      alt=""
      width={tamanho}
      height={tamanho}
      className="shrink-0 rounded-lg"
    />
  );
}
