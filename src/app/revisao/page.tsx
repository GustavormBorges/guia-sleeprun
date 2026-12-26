import type { Metadata } from "next";
import { FilaDeRevisao } from "@/components/FilaDeRevisao";
import { TituloDePagina } from "@/components/TituloDePagina";
import { canonico } from "@/lib/enderecos";

export const metadata: Metadata = {
  title: "Revisão das partidas que você marcou",
  description: "Marque uma partida do SleepReRun como confusa ou para rever e volte a ela aqui, por abertura, com o play no minuto certo. Sem login: fica no seu aparelho.",
  alternates: canonico("/revisao/"),
};

export default function PaginaDeRevisao() {
  return (
    <>
      <TituloDePagina caderno="leitores" titulo="Revisão">
        <p>As partidas que você marcou para voltar, por abertura. A fila fica salva só neste aparelho, sem login: limpar os dados do navegador apaga a fila.</p>
      </TituloDePagina>
      <FilaDeRevisao />
    </>
  );
}
