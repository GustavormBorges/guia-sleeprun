import type { Metadata } from "next";
import { Suspense } from "react";
import { TituloDePagina } from "@/components/TituloDePagina";
import { GradeDeConceitos, type ConceitoParaGrade } from "@/components/GradeDeConceitos";
import { CONCEITOS, FAIXAS, type FaixaId } from "@/lib/conceitos";
import { indiceDeConceitos } from "@/lib/indiceDeConceitos";

export const metadata: Metadata = {
  title: "Conceitos por faixa de rating",
  description:
    "O que o GM Krikor ensina em cada fase da série, do 400 ao 1600+: táticas, aberturas, finais e mentalidade, com os episódios de cada tema.",
};

export default function PaginaDeConceitos() {
  const indice = indiceDeConceitos();
  const conceitos: ConceitoParaGrade[] = CONCEITOS.map((c) => ({
    slug: c.slug,
    nome: c.nome,
    resumo: c.resumo,
    episodios: Object.fromEntries(
      FAIXAS.map((f) => [f.id, indice.get(c.slug)?.get(f.id)?.episodios.length ?? 0]),
    ) as Record<FaixaId, number>,
  }));
  return (
    <>
      <TituloDePagina caderno="conceitos" titulo="Conceitos">
        <p>
          O que o Krikor ensina muda conforme o rating: aos 600 o assunto é parar de entregar peças, aos 1700 é
          calcular e escolher planos. As lições dos resumos estão agrupadas por tema, e cada tema mostra, faixa por
          faixa, os episódios onde ele aparece.
        </p>
      </TituloDePagina>
      <Suspense fallback={<p className="mt-8 text-suave">Carregando…</p>}>
        <GradeDeConceitos conceitos={conceitos} faixas={FAIXAS} />
      </Suspense>
      <p className="mt-10 max-w-3xl text-sm text-suave">
        O agrupamento é automático, por palavras-chave nas regras de ouro de cada resumo; uma lição pode aparecer em mais de
        um tema, e algumas podem cair no tema errado. A faixa é o rating do Krikor no episódio (mediana das partidas).
      </p>
    </>
  );
}
