import type { Metadata } from "next";
import { Suspense } from "react";
import { BuscaNasFalas, type EpisodioParaFalas } from "@/components/BuscaNasFalas";
import { TituloDePagina } from "@/components/TituloDePagina";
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
      <TituloDePagina titulo="Falas">
        <p>
          Procure um lance, uma expressão ou um conceito (“garfo de cavalo”, “mate do pastor”) e veja em quais
          episódios o Krikor falou disso, com o link para o minuto do vídeo.
        </p>
        <p className="text-sm">
          O texto vem das legendas automáticas do YouTube, então pode ter palavras trocadas; aqui aparecem só
          pequenos trechos.
        </p>
      </TituloDePagina>
      <div className="mt-10">
        <Suspense fallback={null}>
          <BuscaNasFalas episodios={episodios} />
        </Suspense>
      </div>
    </>
  );
}
