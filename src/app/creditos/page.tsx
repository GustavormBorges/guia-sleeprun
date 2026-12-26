import type { Metadata } from "next";
import { TituloDePagina } from "@/components/TituloDePagina";
import { canonico } from "@/lib/enderecos";
import { medicaoLigada } from "@/lib/medicao";

export const metadata: Metadata = {
  title: "Créditos",
  description: "De onde vêm os vídeos, as partidas, os dados, as peças e os sons do Guia SleepReRun, e quem fez o projeto.",
  alternates: canonico("/creditos/"),
};

export default function Creditos() {
  return (
    <>
      <TituloDePagina caderno="créditos" titulo="Créditos" />
      <ul className="mt-10 max-w-3xl border-t border-borda">
        <li className="border-b border-borda py-4">
          <strong>GM Krikor Mekhitarian</strong> e o canal SleepReRun, autores
          dos vídeos e das partidas da série SleepReRun. Este site apenas organiza links
          públicos e não hospeda nenhum vídeo.
        </li>
        <li className="border-b border-borda py-4">
          A planilha original <em>sleeprerun_games</em>, que reúne as partidas e os links
          dos vídeos. Os dados deste site vêm de uma cópia mantida pelo autor do projeto.
        </li>
        <li className="border-b border-borda py-4">
          Dados de partidas: <a
            className="underline underline-offset-4 hover:text-destaque"
            href="https://www.chess.com"
            target="_blank"
            rel="noopener noreferrer"
          >Chess.com</a>.
        </li>
        <li className="border-b border-borda py-4">
          Peças do tabuleiro: conjunto <em>cburnett</em>, de Colin M. L. Burnett (licença BSD).
        </li>
        <li className="border-b border-borda py-4">
          Motor de xadrez: <a className="underline underline-offset-4 hover:text-destaque" href="https://stockfishchess.org">Stockfish 19</a>, sem modificações, na versão para
          navegador de Nathan Rugg (
          <a className="underline underline-offset-4 hover:text-destaque" href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/motor/stockfish-19.0.2/Copying.txt`}>
            licença GPL 3
          </a>
          ,{" "}
          <a className="underline underline-offset-4 hover:text-destaque" href="https://github.com/nmrugg/stockfish.js/archive/refs/tags/v19.0.2.tar.gz">
            código-fonte
          </a>
          ).
        </li>
        <li className="border-b border-borda py-4">
          Sons de máquina de escrever (ninari) e de jornal (freesound_community), do{" "}
          <a className="underline underline-offset-4 hover:text-destaque" href="https://pixabay.com/sound-effects/">
            Pixabay
          </a>{" "}
          (licença de conteúdo do Pixabay).
        </li>
      </ul>

      <h2 className="mt-16 font-display text-2xl sm:text-3xl">Sobre este projeto</h2>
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
              className="underline underline-offset-4 hover:text-destaque"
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
              className="underline underline-offset-4 hover:text-destaque"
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

      <h2 id="medicao" className="mt-16 font-display text-2xl sm:text-3xl">O que medimos</h2>
      <div className="mt-4 max-w-2xl space-y-3">
        <p>
          {medicaoLigada
            ? "O Guia conta como o site é usado, para saber o que melhorar. Conta totais, não pessoas."
            : "Hoje, nada: a medição de uso está desligada, e o Guia não envia nada sobre a sua visita. Se um dia for ligada, vai funcionar assim, contando totais, não pessoas."}
        </p>
        <h3 className="font-display text-xl">O que é contado</h3>
        <ul className="list-disc space-y-1 pl-5">
          <li>Quantas visitas o site teve e quais páginas foram abertas, como a da Siciliana.</li>
          <li>Em que página um vídeo foi aberto e em que página a visita terminou.</li>
          <li>Quantas vezes os atalhos de continuar e a revisão foram usados.</li>
        </ul>
        <h3 className="font-display text-xl">O que não é</h3>
        <ul className="list-disc space-y-1 pl-5">
          <li>Seu nome, e-mail ou qualquer cadastro: o site não tem login.</li>
          <li>O que você escreve na busca, e quais partidas você marcou. Isso fica só no seu aparelho.</li>
          <li>O nome que você digita em Minhas partidas e as partidas analisadas.</li>
          <li>De que site você veio, nem o que você faz fora daqui.</li>
        </ul>
        <p>
          Não há cookie nem propaganda, e nada é vendido. A contagem usa o{" "}
          <a className="underline underline-offset-4 hover:text-destaque" href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noopener noreferrer">
            GoatCounter
          </a>
          . Para não contar a mesma visita duas vezes, ele lembra o endereço de internet e o navegador por até 8 horas, sem gravar em
          disco. Guarda só totais, como quantas visitas vieram de cada navegador e país. Se o seu navegador pede para não ser rastreado,
          nada é enviado.
        </p>
        <p>Os vídeos e as imagens deles vêm do YouTube. Ao abrir a página de um episódio ou um vídeo, valem as regras de privacidade de lá.</p>
        <p>
          Em Minhas partidas, o seu navegador pede direto ao Chess.com as partidas públicas do nome que você digitar, e lá valem as regras de
          privacidade deles. O Guia não recebe esse nome. Se você montar um curso, o nome, o resumo das
          partidas, o curso e os seus erros ficam guardados só no seu navegador, com um botão para apagar tudo.
        </p>
      </div>
    </>
  );
}
