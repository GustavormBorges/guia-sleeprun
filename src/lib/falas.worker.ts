// Busca nas falas fora da thread principal: baixar (em paralelo) e ler os JSON das legendas
// pode passar de 20 MB, o que travaria a página se fosse feito junto com a interface.
import { buscarNoEpisodio, indexar, type Achado, type Consulta, type EpisodioIndexado, type Trecho } from "./falas";

export type PedidoDeBusca = { id: number; base: string; temporadas: number[]; consulta: Consulta };
export type RespostaDaBusca =
  | { id: number; tipo: "progresso"; faltam: number[] }
  | { id: number; tipo: "pronto"; achados: Array<[string, Achado[]]> }
  | { id: number; tipo: "erro" };

type Escopo = {
  postMessage(mensagem: RespostaDaBusca): void;
  addEventListener(tipo: "message", ouvinte: (evento: MessageEvent<PedidoDeBusca>) => void): void;
};
const escopo = self as unknown as Escopo;

/** Temporadas já baixadas (ou baixando), guardadas enquanto o worker existir. */
const carregadas = new Map<number, Promise<Map<string, EpisodioIndexado>>>();

function garantir(base: string, t: number): Promise<Map<string, EpisodioIndexado>> {
  let carga = carregadas.get(t);
  if (!carga) {
    carga = (async () => {
      const resposta = await fetch(`${base}/transcricoes/temporada_${t}.json`);
      if (!resposta.ok) throw new Error(`temporada ${t}`);
      const dados = (await resposta.json()) as Record<string, Trecho[]>;
      return new Map(Object.entries(dados).map(([id, trechos]) => [id, indexar(trechos)]));
    })();
    // Se falhar, a próxima busca tenta baixar de novo.
    carga.catch(() => carregadas.delete(t));
    carregadas.set(t, carga);
  }
  return carga;
}

async function responder({ id, base, temporadas, consulta }: PedidoDeBusca): Promise<void> {
  const faltam = temporadas.filter((t) => !carregadas.has(t));
  if (faltam.length > 0) escopo.postMessage({ id, tipo: "progresso", faltam });
  try {
    const mapas = await Promise.all(temporadas.map((t) => garantir(base, t)));
    const achados: Array<[string, Achado[]]> = [];
    for (const mapa of mapas) {
      for (const [video, indexado] of mapa) {
        const lista = buscarNoEpisodio(indexado, consulta);
        if (lista.length > 0) achados.push([video, lista]);
      }
    }
    escopo.postMessage({ id, tipo: "pronto", achados });
  } catch {
    escopo.postMessage({ id, tipo: "erro" });
  }
}

escopo.addEventListener("message", (evento) => {
  void responder(evento.data);
});
