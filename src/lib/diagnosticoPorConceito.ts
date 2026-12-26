import type { AnaliseDaPartida, Erro } from "./analiseDaPartida";
import type { PartidaDaPessoa } from "./chessCom";
import { PAGINA_DO_CONCEITO, type ConceitoDoErro } from "./conceitoDoErro";
import type { Indicacao } from "./diagnostico";
import type { ItemDaBusca } from "./indice";
import { licoesDe, type LicaoDoConceito } from "./licoesDosConceitos";
import type { Revisao } from "./revisao";
import { chaveDaPartida } from "./vistos";

const EPISODIOS = 3;

/** As vezes em que um conceito apareceu nos erros da pessoa, do erro que mais custou para o que menos. */
export type ConceitoNasPartidas = { tatica: ConceitoDoErro["tatica"]; vezes: { partida: PartidaDaPessoa; erro: Erro; conceito: ConceitoDoErro }[]; partidas: number };

export type IndicacaoPorConceito = { conceito: ConceitoNasPartidas; licao: LicaoDoConceito; item: ItemDaBusca; href: string; paraRever: boolean };

/** Conta em quantas partidas cada conceito apareceu; no empate, vem o que mais custou. Erro sem conceito fica de fora. */
export function agruparConceitos(partidas: PartidaDaPessoa[], analiseDe: (p: PartidaDaPessoa) => AnaliseDaPartida | undefined): ConceitoNasPartidas[] {
  const grupos = new Map<string, ConceitoNasPartidas>();
  for (const partida of partidas) {
    for (const erro of analiseDe(partida)?.erros ?? []) {
      if (!erro.conceito) continue;
      const { tatica } = erro.conceito;
      const grupo = grupos.get(tatica) ?? { tatica, vezes: [], partidas: 0 };
      if (!grupo.vezes.some((v) => v.partida === partida)) grupo.partidas++;
      grupo.vezes.push({ partida, erro, conceito: erro.conceito });
      grupos.set(tatica, grupo);
    }
  }
  const custo = (c: ConceitoNasPartidas) => c.vezes.reduce((s, v) => s + v.erro.queda, 0);
  const lista = [...grupos.values()].sort((a, b) => b.partidas - a.partidas || custo(b) - custo(a));
  for (const c of lista) c.vezes.sort((a, b) => b.erro.queda - a.erro.queda);
  return lista;
}

/** As lições de cada conceito, com o episódio delas: a marcada para rever na frente, as já vistas de fora. */
export function filasPorConceito(conceitos: ConceitoNasPartidas[], indice: ItemDaBusca[], vistos: ReadonlySet<string>, revisao: Revisao): IndicacaoPorConceito[][] {
  return conceitos.map((conceito) => {
    const daPessoa = conceito.vezes[0].conceito;
    const candidatas = licoesDe(daPessoa).flatMap((licao) => {
      const item = indice.find((i) => i.t === licao.t && i.e === licao.e && i.vi && i.ini !== undefined);
      if (!item) return [];
      const id = chaveDaPartida(item.lp);
      const paraRever = revisao.has(id);
      return paraRever || !vistos.has(id) ? [{ conceito, licao, item, paraRever, href: `/conceitos/${PAGINA_DO_CONCEITO[conceito.tatica]}/` }] : [];
    });
    return candidatas.sort((a, b) => Number(b.paraRever) - Number(a.paraRever));
  });
}

/**
 * Até três episódios: os dois primeiros da conta por abertura e um do conceito que apareceu em mais partidas. Sem conceito, ou
 * com as lições dele já vistas, fica a recomendação por abertura como era. Se as aberturas derem menos de dois, os conceitos completam.
 */
export function combinar(porAbertura: Indicacao[], conceitos: ConceitoNasPartidas[], indice: ItemDaBusca[], vistos: ReadonlySet<string>, revisao: Revisao): (Indicacao | IndicacaoPorConceito)[] {
  const base = porAbertura.slice(0, EPISODIOS - 1);
  const usados = new Set(base.map((i) => `${i.item.t}-${i.item.e}`));
  const filas = filasPorConceito(conceitos, indice, vistos, revisao);
  const porConceito: IndicacaoPorConceito[] = [];
  while (base.length + porConceito.length < EPISODIOS && filas.some((f) => f.length > 0)) {
    for (const fila of filas) {
      if (base.length + porConceito.length === EPISODIOS) break;
      let i = fila.shift();
      while (i && usados.has(`${i.item.t}-${i.item.e}`)) i = fila.shift();
      if (!i) continue;
      usados.add(`${i.item.t}-${i.item.e}`);
      porConceito.push(i);
    }
  }
  return porConceito.length > 0 ? [...base, ...porConceito] : porAbertura;
}
