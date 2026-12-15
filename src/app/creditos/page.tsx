import type { Metadata } from "next";
import { TituloDePagina } from "@/components/TituloDePagina";

export const metadata: Metadata = { title: "Créditos" };

export default function Creditos() {
  return (
    <>
      <TituloDePagina titulo="Créditos" />
      <ul className="mt-10 max-w-3xl border-t border-borda">
        <li className="border-b border-borda py-4">
          <strong>GM Krikor Mekhitarian</strong> e o canal SleepReRun, autores
          dos vídeos e das partidas da série SleepReRun. Este site apenas organiza links
          públicos e não hospeda nenhum vídeo.
        </li>
        <li className="border-b border-borda py-4">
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
        <li className="border-b border-borda py-4">
          As <strong>falas</strong> da busca nas falas vêm das legendas automáticas do YouTube dos
          vídeos do GM Krikor, reunidas no guia de <strong>lucascmrg</strong>. O site mostra só
          pequenos trechos, sempre com o link para o vídeo no minuto correspondente.
        </li>
        <li className="border-b border-borda py-4">
          A planilha original <em>sleeprerun_games</em>, que reúne as partidas e os links
          dos vídeos. Os dados deste site vêm de uma cópia mantida pelo autor do projeto.
        </li>
        <li className="border-b border-borda py-4">
          Dados de partidas: <a
            className="text-destaque underline"
            href="https://www.chess.com"
            target="_blank"
            rel="noopener noreferrer"
          >Chess.com</a>.
        </li>
        <li className="border-b border-borda py-4">
          Peças do tabuleiro: conjunto <em>cburnett</em>, de Colin M. L. Burnett (licença BSD).
        </li>
      </ul>

      <h2 className="mt-16 font-display text-3xl uppercase sm:text-4xl">Sobre este projeto</h2>
      <div className="mt-4 max-w-2xl space-y-3">
        <p>
          Este site foi feito por <strong>Gustavo Borges</strong>. As partidas da série ficam numa
          planilha grande, e achar uma abertura ou abrir o vídeo certo era lento. O objetivo do guia
          é facilitar isso: buscar por temporada, abertura ou título e ir direto ao vídeo e à
          partida.
        </p>
        <ul className="border-t border-borda">
          <li className="border-b border-borda py-4">
            <a
              className="text-destaque underline"
              href="https://docs.google.com/spreadsheets/d/1mwx8qUnzEAgUCR_7CNAGpaCUVPFIyFPcXFJawwWsrEk/edit"
              target="_blank"
              rel="noopener noreferrer"
            >
              Base de dados (planilha)
            </a>
            : a cópia da planilha de onde saem os dados deste site, aberta para leitura.
          </li>
          <li className="border-b border-borda py-4">
            <a
              className="text-destaque underline"
              href="https://github.com/GustavormBorges"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            : perfil do autor.
          </li>
        </ul>
      </div>
    </>
  );
}
