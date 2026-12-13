import type { Metadata } from "next";
import { Suspense } from "react";
import { BuscaNasFalas, type EpisodioParaFalas } from "@/components/BuscaNasFalas";
import { temResumo } from "@/lib/conteudo";
import { carregarTemporadas } from "@/lib/dados";

export const metadata: Metadata = {
  title: "Busca nas falas",
  description:
    "Procure o que o GM Krikor disse nos vídeos do SleepReRun e abra o vídeo no minuto exato.",
};

export default function PaginaDeFalas() {
  const episodios: EpisodioParaFalas[] = carregarTemporadas().flatMap((t) =>
    t.episodios.flatMap((ep) =>
      ep.conteudo && !ep.conteudo.foraDaSerie
        ? [{ t: t.numero, e: ep.numero, id: ep.conteudo.id, ti: ep.conteudo.titulo, rs: temResumo(ep.conteudo) }]
        : [],
    ),
  );
  return (
    <>
      <h1 className="font-display text-4xl font-semibold">Busca nas falas</h1>
      <p className="mt-3 max-w-2xl text-suave">
        Procure um lance, uma expressão ou um conceito (“garfo de cavalo”, “mate do pastor”) e veja em
        quais episódios o Krikor falou disso, com o link para o minuto do vídeo. O texto vem das
        legendas automáticas do YouTube, então pode ter palavras trocadas; aqui aparecem só pequenos
        trechos.
      </p>
      <div className="mt-8">
        <Suspense fallback={null}>
          <BuscaNasFalas episodios={episodios} />
        </Suspense>
      </div>
    </>
  );
}
