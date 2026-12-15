import type { Achado, Consulta } from "./falas";
import type { PedidoDeBusca, RespostaDaBusca } from "./falas.worker";

type Pendente = {
  resolver: (achados: Array<[string, Achado[]]>) => void;
  rejeitar: (erro: Error) => void;
  aoProgredir: (faltam: number[]) => void;
};

/** Conversa com o worker da busca nas falas. O worker só nasce na primeira busca. */
export function criarBuscadorDeFalas(base: string) {
  let worker: Worker | null = null;
  let proximoId = 0;
  const pendentes = new Map<number, Pendente>();

  function obter(): Worker {
    if (worker) return worker;
    worker = new Worker(new URL("./falas.worker.ts", import.meta.url), { type: "module" });
    worker.addEventListener("message", (evento: MessageEvent<RespostaDaBusca>) => {
      const resposta = evento.data;
      const pendente = pendentes.get(resposta.id);
      if (!pendente) return;
      if (resposta.tipo === "progresso") return pendente.aoProgredir(resposta.faltam);
      pendentes.delete(resposta.id);
      if (resposta.tipo === "pronto") pendente.resolver(resposta.achados);
      else pendente.rejeitar(new Error("falas"));
    });
    return worker;
  }

  return {
    buscar(temporadas: number[], consulta: Consulta, aoProgredir: (faltam: number[]) => void) {
      return new Promise<Array<[string, Achado[]]>>((resolver, rejeitar) => {
        const id = ++proximoId;
        pendentes.set(id, { resolver, rejeitar, aoProgredir });
        const pedido: PedidoDeBusca = { id, base, temporadas, consulta };
        obter().postMessage(pedido);
      });
    },
    encerrar() {
      worker?.terminate();
      worker = null;
      pendentes.clear();
    },
  };
}
