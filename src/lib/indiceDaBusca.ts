import type { ItemDaBusca } from "./indice";

let indice: Promise<ItemDaBusca[]> | null = null;

/** O índice de todas as temporadas (public `busca.json`), baixado uma vez por visita e só quando é preciso. */
export function carregarIndice(): Promise<ItemDaBusca[]> {
  indice ??= fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/busca.json`).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json() as Promise<ItemDaBusca[]>;
  });
  indice.catch(() => (indice = null));
  return indice;
}
