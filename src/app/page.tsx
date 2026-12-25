import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { CapitulosTemporadas } from "@/components/CapitulosTemporadas";
import { ComecePorUmaAbertura } from "@/components/ComecePorUmaAbertura";
import { HeroSpeedrun } from "@/components/HeroSpeedrun";
import { montarCapitulos } from "@/lib/capitulos";
import { montarEntradas, numerosDaSerie } from "@/lib/entradas";
import { montarSplits } from "@/lib/splits";

export function generateMetadata(): Metadata {
  return {
    // Absoluto: o modelo "%s | Guia SleepReRun" do layout não vale para a página do mesmo nível.
    title: { absolute: "Aberturas nas partidas do GM Krikor | Guia SleepReRun" },
    description: `Estude uma abertura pelas partidas do GM Krikor na série SleepReRun: ${numerosDaSerie().partidas} partidas de 7 temporadas, organizadas por abertura e cor, com links para os vídeos.`,
  };
}

export default function Home() {
  const splits = montarSplits();
  const pecas = readFileSync(path.join(process.cwd(), "public", "pecas.svg"), "utf-8");
  return (
    <>
      {/* As peças vêm no próprio HTML: com o arquivo à parte, o tabuleiro nascia vazio até ele chegar. */}
      <div aria-hidden="true" className="absolute size-0 overflow-hidden" dangerouslySetInnerHTML={{ __html: pecas }} />
      <HeroSpeedrun splits={splits} numeros={numerosDaSerie()} />
      <ComecePorUmaAbertura entradas={montarEntradas()} />
      <CapitulosTemporadas capitulos={montarCapitulos(splits)} />
    </>
  );
}
