// O curso da pessoa: até 8 episódios em capítulos de no máximo 2 de abertura, 1 de conceito e 1 erro dela para rever.
// A ordem: o que ela marcou para rever; a abertura em que mais perdeu (no empate, a de mais pontos do diagnóstico); depois os capítulos
// dessa abertura, do que ela mais joga para o maior do Guia. Fica gravada ao montar: se mudasse a cada "visto", nunca acabaria.
// Rating não entra: ver diagnostico.ts.

import { nomeSemLances } from "./aberturas";
import { plural } from "./placar";
import { filasPorAbertura, type AberturaJogada, type Diagnostico } from "./diagnostico";
import { filasPorConceito, type ConceitoNasPartidas } from "./diagnosticoPorConceito";
import type { ErroGuardado } from "./errosParaRever";
import { NOME_DO_CONCEITO } from "./explicarErro";
import type { ItemDaBusca } from "./indice";
import { capituloDaPartida } from "./recomendacao";
import type { Revisao } from "./revisao";
import { traduzirAbertura } from "./traduzirAbertura";
import { chaveDaPartida } from "./vistos";

/** Vagas da abertura principal e da segunda. A sobra volta para a principal e depois para as seguintes. */
const VAGAS = [4, 2];
const DE_ABERTURA = 6;
const DE_CONCEITO = 2;
const POR_CAPITULO = 2;

export type ItemDoCurso = {
  /** Id da partida do Krikor, como em "vistos". */
  id: string;
  motivo: string;
  /** A lição do resumo, quando o episódio entrou por um conceito. */
  licao?: string;
};
export type CapituloDoCurso = { itens: ItemDoCurso[]; /** Id de um erro guardado. */ erro?: string };
export type Curso = { em: number; titulo: string; base: string; capitulos: CapituloDoCurso[]; depois: string[] };

type Escolha = ItemDoCurso & { rever: boolean };

const nomeDa = (a: AberturaJogada) => `${a.familia.nome} de ${a.cor}`;
const primeiroOsDeRever = <T extends { rever: boolean }>(lista: T[]) => [...lista].sort((a, b) => Number(b.rever) - Number(a.rever));

/** As partidas de uma abertura em ordem de curso: um capítulo de cada vez. */
function emCapitulos(a: AberturaJogada, itens: ItemDaBusca[], indice: ItemDaBusca[], revisao: Revisao): ItemDaBusca[] {
  const somar = (ids: string[]) => ids.reduce((m, id) => m.set(id, (m.get(id) ?? 0) + 1), new Map<string, number>());
  const jogados = somar(a.partidas.map((p) => capituloDaPartida({ f: a.familia.slug, ao: nomeSemLances(p.abertura), a: traduzirAbertura(p.abertura) }).id));
  const noGuia = somar(indice.filter((i) => i.f === a.familia.slug && i.c === itens[0]?.c).map((i) => capituloDaPartida(i).id));
  return itens
    .map((item) => {
      const { id } = capituloDaPartida(item);
      return { item, id, rever: revisao.has(chaveDaPartida(item.lp)), jogou: jogados.get(id) ?? 0, tamanho: id === "outras" ? 0 : (noGuia.get(id) ?? 0) };
    })
    .sort((x, y) => Number(y.rever) - Number(x.rever) || y.jogou - x.jogou || y.tamanho - x.tamanho || x.id.localeCompare(y.id))
    .map((x) => x.item);
}

function motivoDaAbertura(a: AberturaJogada, item: ItemDaBusca, anterior: ItemDaBusca | undefined, total: number): string {
  const { id, nome } = capituloDaPartida(item);
  if (!anterior) {
    const perdeu = a.placar.derrotas > 0 ? `, com ${plural(a.placar.derrotas, "derrota", "derrotas")}` : "";
    return `${nomeDa(a)}: ${a.partidas.length} das suas últimas ${plural(total, "partida", "partidas")}${perdeu}.`;
  }
  return capituloDaPartida(anterior).id === id ? `Mais uma de ${nomeDa(a)}, em ${nome}.` : `Próximo capítulo de ${nomeDa(a)}: ${nome}.`;
}

type Entrada = {
  diagnostico: Pick<Diagnostico, "total" | "jogadas">;
  conceitos: ConceitoNasPartidas[];
  /** Quantas partidas o motor analisou. */
  analisadas: number;
  /** Os que estão na hora de rever, do que mais custou para o que menos. */
  erros: ErroGuardado[];
  indice: ItemDaBusca[];
  vistos: ReadonlySet<string>;
  revisao: Revisao;
  em: number;
};

/** Null quando não sobra nada para estudar: nenhum episódio novo nem erro para rever. */
export function montarCurso({ diagnostico: d, conceitos, analisadas, erros, indice, vistos, revisao, em }: Entrada): Curso | null {
  const usados = new Set<string>();
  /** Tira da fila o primeiro episódio que ainda não está no curso. */
  const tirar = <T>(fila: T[], itemDe: (x: T) => ItemDaBusca): T | undefined => {
    for (let x = fila.shift(); x; x = fila.shift()) {
      const { t, e } = itemDe(x);
      if (usados.has(`${t}-${e}`)) continue;
      usados.add(`${t}-${e}`);
      return x;
    }
  };

  const aberturas = filasPorAbertura(d.jogadas, indice, vistos, revisao)
    .filter((f) => f.itens.length > 0)
    .sort((a, b) => b.abertura.placar.derrotas - a.abertura.placar.derrotas) // estável: no empate, a ordem dos pontos
    .map((f) => ({ ...f, itens: emCapitulos(f.abertura, f.itens, indice, revisao), escolhidos: [] as ItemDaBusca[] }));
  let vagas = DE_ABERTURA;
  const encher = (f: (typeof aberturas)[number], ate: number) => {
    while (vagas > 0 && f.escolhidos.length < ate) {
      const item = tirar(f.itens, (i) => i);
      if (!item) return;
      f.escolhidos.push(item);
      vagas--;
    }
  };
  aberturas.forEach((f, i) => encher(f, VAGAS[i] ?? 0));
  aberturas.forEach((f) => encher(f, DE_ABERTURA));
  const marcado = (item: ItemDaBusca, motivo: string) => {
    const id = chaveDaPartida(item.lp);
    const rever = revisao.has(id);
    return { id, rever, motivo: rever ? `Você marcou para rever. ${motivo}` : motivo };
  };
  const deAbertura: Escolha[] = primeiroOsDeRever(
    aberturas.flatMap((f) => f.escolhidos.map((item, i) => marcado(item, motivoDaAbertura(f.abertura, item, f.escolhidos[i - 1], d.total)))),
  );

  const filas = filasPorConceito(conceitos, indice, vistos, revisao);
  const deConceito: (Escolha & { tatica: string })[] = [];
  while (deConceito.length < DE_CONCEITO && filas.some((f) => f.length > 0)) {
    for (const fila of filas) {
      const x = deConceito.length < DE_CONCEITO && tirar(fila, (i) => i.item);
      if (!x) continue;
      const { tatica, partidas } = x.conceito;
      const motivo = `${NOME_DO_CONCEITO[tatica]}: apareceu nos seus erros em ${partidas} de ${plural(analisadas, "partida analisada", "partidas analisadas")}.`;
      deConceito.push({ ...marcado(x.item, motivo), licao: x.licao.texto, tatica });
    }
  }

  const licoes = primeiroOsDeRever(deConceito);
  const sobram = [...erros];
  const capitulos: CapituloDoCurso[] = [];
  const total = Math.max(Math.ceil(deAbertura.length / POR_CAPITULO), licoes.length, erros.length > 0 ? 1 : 0);
  for (let i = 0; i < total; i++) {
    const licao = licoes[i];
    // O erro do capítulo é do mesmo conceito da lição, se houver; se não, o que mais custou.
    const mesmo = sobram.findIndex((e) => e.conceito.tatica === licao?.tatica);
    const [erro] = sobram.splice(Math.max(0, mesmo), 1);
    const itens = primeiroOsDeRever([...deAbertura.slice(i * POR_CAPITULO, (i + 1) * POR_CAPITULO), ...(licao ? [licao] : [])]);
    capitulos.push({ itens: itens.map(({ id, motivo, licao: texto }) => ({ id, motivo, ...(texto && { licao: texto }) })), ...(erro && { erro: erro.id }) });
  }
  if (capitulos.length === 0) return null;

  const dentro = aberturas.filter((f) => f.escolhidos.length > 0);
  const ensinados = new Set<string>(deConceito.map((c) => c.tatica));
  const depois = [
    ...dentro.filter((f) => f.itens.length > 0).map((f) => `${nomeDa(f.abertura)}: mais ${plural(f.itens.length, "partida", "partidas")} do Krikor`),
    ...aberturas.filter((f) => f.escolhidos.length === 0).map((f) => nomeDa(f.abertura)),
    ...conceitos.filter((c) => !ensinados.has(c.tatica)).map((c) => NOME_DO_CONCEITO[c.tatica]),
  ];
  return {
    em,
    titulo: dentro[0] ? `Seu curso de ${nomeDa(dentro[0].abertura)}` : deConceito[0] ? "Seu curso pelos seus erros" : "Seus erros para rever",
    base: `Montado das suas últimas ${plural(d.total, "partida", "partidas")}${analisadas > 0 ? `, ${analisadas === d.total ? "todas" : analisadas} com os erros procurados` : ", só pelas aberturas"}.`,
    capitulos,
    depois,
  };
}

export type AndamentoDoCurso = {
  episodios: number;
  vistos: number;
  /** Do curso, os que estão marcados para rever agora. */
  paraRever: number;
  /** Por capítulo. */
  prontos: boolean[];
  /** O capítulo da vez; null quando o curso acabou. */
  atual: number | null;
  /** Id da próxima partida: a marcada para rever ou a primeira não vista. */
  proxima: string | null;
};

export function andamentoDoCurso(c: Curso, vistos: ReadonlySet<string>, revisao: Revisao, erros: ErroGuardado[]): AndamentoDoCurso {
  const ids = c.capitulos.flatMap((cap) => cap.itens.map((i) => i.id));
  const tentou = (id: string | undefined) => {
    const erro = erros.find((e) => e.id === id);
    return !erro || erro.tentado >= c.em;
  };
  const prontos = c.capitulos.map((cap) => cap.itens.every((i) => vistos.has(i.id) && !revisao.has(i.id)) && tentou(cap.erro));
  const atual = prontos.indexOf(false);
  return {
    episodios: ids.length,
    vistos: ids.filter((id) => vistos.has(id)).length,
    paraRever: ids.filter((id) => revisao.has(id)).length,
    prontos,
    atual: atual < 0 ? null : atual,
    proxima: ids.find((id) => revisao.has(id)) ?? ids.find((id) => !vistos.has(id)) ?? null,
  };
}
