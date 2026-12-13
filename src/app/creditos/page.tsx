import type { Metadata } from "next";

export const metadata: Metadata = { title: "Créditos" };

export default function Creditos() {
  return (
    <>
      <h1 className="font-display text-4xl font-semibold">Créditos</h1>
      <ul className="mt-6 max-w-2xl list-disc space-y-3 pl-5">
        <li>
          <strong>GM Krikor Mekhitarian</strong> e o canal SleepReRun, autores
          dos vídeos e das partidas da série SleepReRun. Este site apenas organiza links
          públicos e não hospeda nenhum vídeo.
        </li>
        <li>
          <strong>lucascmrg</strong>, autor do{" "}
          <a
            className="text-destaque underline"
            href="https://github.com/lucascmrg/guia-sleeprun-xadrez-gm-krikor"
            target="_blank"
            rel="noopener noreferrer"
          >
            guia da temporada 7
          </a>
          , que serviu de referência de organização e de experiência. O autor deu
          permissão para este projeto, inclusive para usar os resumos dos episódios.
        </li>
        <li>
          As <strong>falas</strong> da busca nas falas vêm das legendas automáticas do YouTube dos
          vídeos do GM Krikor, reunidas no guia de <strong>lucascmrg</strong>. O site mostra só
          pequenos trechos, sempre com o link para o vídeo no minuto correspondente.
        </li>
        <li>
          A planilha original <em>sleeprerun_games</em>, que reúne as partidas e os links
          dos vídeos. Os dados deste site vêm de uma cópia mantida pelo autor do projeto.
        </li>
        <li>
          Dados de partidas: <a
            className="text-destaque underline"
            href="https://www.chess.com"
            target="_blank"
            rel="noopener noreferrer"
          >Chess.com</a>.
        </li>
      </ul>
    </>
  );
}
