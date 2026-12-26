import Link from "next/link";
import type { numerosDaSerie } from "@/lib/entradas";
import type { Split } from "@/lib/splits";
import { formatarTimer } from "@/lib/timer";
import { ContinuarAssistindo } from "./ContinuarAssistindo";
import { ContinueEstudando } from "./ContinueEstudando";
import { LinkDaRevisao } from "./FilaDeRevisao";
import { FaixaDeNumeros } from "./FaixaDeNumeros";
import { LinhaDeEdicao } from "./LinhaDeEdicao";

export const PRIMARIO =
  "inline-flex min-h-12 items-center justify-center rounded-sm bg-destaque px-6 font-meta font-semibold text-sobre-destaque hover:bg-foreground";

/**
 * Primeira tela da home: a manchete, para que serve o site e uma ação. Para quem já começou uma
 * abertura, a ação é continuar. O HTML já chega pronto, sem animação de entrada.
 */
export function HeroSpeedrun({ splits, numeros }: { splits: Split[]; numeros: ReturnType<typeof numerosDaSerie> }) {
  const total = splits.reduce((soma, s) => soma + s.segundos, 0);
  const ratings = splits.flatMap((s) => [s.ratingMin, s.ratingMax]).filter((r): r is number => r !== null);
  return (
    // Largura total da tela.
    <div className="textura -mt-5 sm:-mt-10 mx-[calc(50%-50vw)] border-b border-borda">
      <section aria-labelledby="titulo-hero" className="mx-auto max-w-6xl px-4 pt-14 pb-10 sm:pt-24 sm:pb-14">
        <LinhaDeEdicao>Guia gratuito e não oficial, feito por fã</LinhaDeEdicao>
        <h1 id="titulo-hero" className="manchete font-display text-[clamp(2.75rem,10.5vw,7.5rem)] leading-[0.9] uppercase">
          Sete subidas.
          <span className="sr-only"> Do rating 400 a mais de 2000.</span>
        </h1>
        {/* Altura reservada no celular: a troca pelo "Continue estudando" não empurra a página. */}
        <div className="mt-6 max-sm:min-h-[11.5rem] sm:mt-8">
          <ContinueEstudando
            senao={
              <>
                <p className="max-w-xl text-lg leading-snug sm:text-xl">Estude uma abertura assistindo às partidas do GM Krikor na SleepReRun, no minuto certo do vídeo.</p>
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                  <Link href="/aberturas/" className={PRIMARIO}>
                    Escolher uma abertura
                  </Link>
                  <ContinuarAssistindo />
                  <LinkDaRevisao />
                </div>
              </>
            }
          />
        </div>
        <div className="mt-8 sm:mt-14">
          <FaixaDeNumeros
            numeros={[
              ["Partidas", numeros.partidas],
              ["Com vídeo", numeros.comVideo],
              ["No minuto", numeros.comMinuto],
              ["Vídeo", formatarTimer(total)],
              ["Rating", `${Math.min(...ratings)}–${Math.max(...ratings)}`],
            ]}
          />
        </div>
      </section>
    </div>
  );
}
