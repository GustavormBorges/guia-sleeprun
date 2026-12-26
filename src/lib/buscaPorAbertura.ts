import { APELIDOS_DAS_FAMILIAS, APELIDOS_DOS_SISTEMAS, PALAVRAS_COMUNS } from "./apelidos";
import { FAMILIAS } from "./aberturas";
import { combinaTodas, normalizar } from "./busca";
import type { ItemDaBusca } from "./indice";
import { sistemaDaAbertura } from "./sistemas";

/**
 * Busca pela classificação: o termo vira uma família, sistema, abertura ou variação, e a contagem é
 * a mesma das páginas. O que só cita o termo fica fora da conta, separado por motivo.
 */

const LIGACOES = new Set(["de", "do", "da", "dos", "das", "e", "com", "o", "a", "the", "of", "and", "with"]);
const TIPOS = new Set(
  "defesa defense abertura opening jogo game variacao variation ataque attack sistema system linha line".split(" "),
);
/** Onde termina a abertura que encabeça o nome em inglês ("English Opening | Anglo Indian..."). */
const FIM_DA_ABERTURA = new Set(["defense", "opening", "game", "attack", "gambit", "system"]);
/** Apelido curto casaria com pedaço de muito nick ("kan" em "balkan"). */
const MINIMO_NO_ADVERSARIO = 4;

export function palavras(texto: string): string[] {
  return normalizar(texto.replace(/['’]/g, ""))
    .split(" ")
    .filter((p) => p && !LIGACOES.has(p))
    // "Ataque Clássico" e "Variação Clássica": o gênero vem do substantivo, a busca é a mesma.
    .map((p) => (p === "classico" ? "classica" : p));
}

type NomesDoItem = { pt: string[]; en: string[]; aberturaPt: string[]; aberturaEn: string[] };
const memoria = new Map<string, NomesDoItem>();

function nomesDe(i: ItemDaBusca): NomesDoItem {
  const chave = `${i.a}|${i.ao}`;
  let nomes = memoria.get(chave);
  if (!nomes) {
    const en = palavras(i.ao);
    const fim = en.findIndex((p) => FIM_DA_ABERTURA.has(p));
    nomes = { pt: palavras(i.a), en, aberturaPt: palavras(i.a.split(",")[0]), aberturaEn: fim < 0 ? en : en.slice(0, fim + 1) };
    memoria.set(chave, nomes);
  }
  return nomes;
}

/** Limpar nicks e títulos de todas as partidas a cada tecla é o que mais pesa na busca: guarda o resultado. */
function guardando<T>(limpar: (texto: string) => T): (texto: string) => T {
  const prontos = new Map<string, T>();
  return (texto) => {
    let limpo = prontos.get(texto);
    if (limpo === undefined) prontos.set(texto, (limpo = limpar(texto)));
    return limpo;
  };
}
const nickLimpo = guardando(normalizar);
const palavrasDoTitulo = guardando(palavras);

const contem = (nome: string[], termo: string[]) => termo.every((p) => nome.includes(p));
const iguais = (a: string[], b: string[]) => a.length === b.length && contem(a, b);
/** As palavras do termo aparecem seguidas. */
const temFrase = (nome: string[], termo: string[]) => ` ${nome.join(" ")} `.includes(` ${termo.join(" ")} `);
const eApelido = (termo: string[], apelido: string) => iguais(termo, apelido.split(" "));

/** Apelidos de mais de uma palavra escritos juntos: "carokann" → "caro kann". */
const GRUDADOS = new Map(
  [
    ...Object.values(APELIDOS_DAS_FAMILIAS).flat(),
    ...Object.values(APELIDOS_DOS_SISTEMAS).flatMap((s) => Object.values(s).flatMap((x) => x.nomes)),
  ]
    .filter((n) => n.includes(" "))
    .map((n) => [n.replaceAll(" ", ""), n.split(" ")]),
);
const palavrasDaBusca = (busca: string) => palavras(busca).flatMap((p) => GRUDADOS.get(p) ?? [p]);

export type Reconhecida = {
  nivel: "familia" | "sistema" | "abertura" | "variacao" | "nome";
  familia?: string;
  /** Um ou mais sistemas da mesma família ("dragão" são três). */
  sistemas?: string[];
  itens: ItemDaBusca[];
  /** O termo é o nome completo de uma variação que caiu num grupo maior. */
  variacaoExata?: { familia: string; nome: string; itens: number };
};

/** O sistema da partida, ou undefined se a família não tem sistemas ou a linha é das "outras". */
const sistemaDe = (i: ItemDaBusca) => sistemaDaAbertura(i.f, i.ao)?.id;

function acharFamilia(termo: string[]): string | undefined {
  return (
    Object.entries(APELIDOS_DAS_FAMILIAS).find(([, nomes]) => nomes.some((n) => eApelido(termo, n)))?.[0] ??
    FAMILIAS.find((f) => iguais(termo, palavras(f.nome)))?.slug
  );
}

function acharSistemas(termo: string[]): { familia: string; sistemas: string[] } | undefined {
  for (const [familia, sistemas] of Object.entries(APELIDOS_DOS_SISTEMAS)) {
    const apelidoDaFamilia = (APELIDOS_DAS_FAMILIAS[familia] ?? []).map((n) => n.split(" ")).find((n) => contem(termo, n));
    const resto = apelidoDaFamilia ? termo.filter((p) => !apelidoDaFamilia.includes(p) && !TIPOS.has(p)) : termo;
    const achados = Object.entries(sistemas)
      .filter(([, s]) => (apelidoDaFamilia || !s.soComFamilia) && s.nomes.some((n) => eApelido(resto, n)))
      .map(([id]) => id);
    if (achados.length > 0) return { familia, sistemas: achados };
  }
}

/** O termo sem as palavras de tipo ("abertura", "defense"), se sobrar alguma. */
function semTipos(termo: string[]): string[] {
  const curto = termo.filter((p) => !TIPOS.has(p));
  return curto.length > 0 ? curto : termo;
}

function reconhecer(termo: string[], itens: ItemDaBusca[]): Omit<Reconhecida, "variacaoExata"> | undefined {
  const curto = semTipos(termo);
  // A forma completa vem antes: "ataque" e "defesa" separam as duas Índias do Rei.
  const formas = curto.length < termo.length ? [termo, curto] : [termo];

  for (const t of formas) {
    const familia = acharFamilia(t);
    if (familia) return { nivel: "familia", familia, itens: itens.filter((i) => i.f === familia) };
  }
  for (const t of formas) {
    const achado = acharSistemas(t);
    if (achado) {
      const { familia, sistemas } = achado;
      const doSistema = itens.filter((i) => i.f === familia && sistemas.includes(sistemaDe(i) ?? ""));
      return { nivel: "sistema", familia, sistemas, itens: doSistema };
    }
  }
  for (const t of formas) {
    const regras: Array<[Reconhecida["nivel"], (n: NomesDoItem, i: ItemDaBusca) => boolean]> = [
      ["abertura", (n) => contem(n.aberturaPt, t) || contem(n.aberturaEn, t)],
      ["variacao", (n) => iguais(n.pt, t) || iguais(n.en, t)],
      ["nome", (n) => temFrase(n.pt, t) || temFrase(n.en, t)],
      // "francesa avanço": a família mais uma palavra do nome da variação.
      [
        "nome",
        (n, i) =>
          contem(n.pt, t) && (APELIDOS_DAS_FAMILIAS[i.f] ?? []).some((apelido) => contem(t, apelido.split(" "))),
      ],
    ];
    for (const [nivel, regra] of regras) {
      const achados = itens.filter((i) => regra(nomesDe(i), i));
      if (achados.length > 0) return { nivel, itens: achados };
    }
  }
}

const eComum = (termo: string[]) =>
  termo.length === 1 && (Object.hasOwn(PALAVRAS_COMUNS, termo[0]) || /^(?:\d+|[a-h][1-8])$/.test(termo[0]));

function citaNoTitulo(i: ItemDaBusca, termo: string[]): boolean {
  const titulo = palavrasDoTitulo(i.ti);
  return temFrase(titulo, termo) || (termo.length > 1 && titulo.includes(termo.join("")));
}

/** O que o termo quer dizer como abertura; undefined se a busca deve seguir em texto livre. */
export function reconhecerAbertura(busca: string, itens: ItemDaBusca[]): Reconhecida | undefined {
  const termo = palavrasDaBusca(busca);
  if (termo.length === 0 || eComum(termo) || termo.every((p) => TIPOS.has(p))) return undefined;
  const nick = normalizar(busca);
  if (itens.some((i) => nickLimpo(i.v) === nick)) return undefined;
  const achada = reconhecer(termo, itens);
  if (!achada) return undefined;
  // Palavra que só está no nome de poucas variações e é mais comum nos títulos ("sacrifício") é texto.
  if (achada.nivel === "nome") {
    const nela = new Set(achada.itens);
    if (itens.filter((i) => !nela.has(i) && citaNoTitulo(i, termo)).length > achada.itens.length) return undefined;
  }
  const exata = achada.itens.filter((i) => iguais(nomesDe(i).pt, termo) || iguais(nomesDe(i).en, termo));
  if (exata.length === 0) return achada;
  // O nome em inglês pode juntar mais de um original na mesma variação em português: conta todos.
  const { a: nome, f: familia } = exata[0];
  const daVariacao = achada.itens.filter((i) => i.a === nome && i.f === familia).length;
  return daVariacao < achada.itens.length ? { ...achada, variacaoExata: { familia, nome, itens: daVariacao } } : achada;
}

/** Abertura a sugerir quando a palavra é comum demais para escolher sozinha. */
export function aberturaSugerida(busca: string): string | undefined {
  const termo = palavras(busca);
  return termo.length === 1 && Object.hasOwn(PALAVRAS_COMUNS, termo[0]) ? PALAVRAS_COMUNS[termo[0]] || undefined : undefined;
}

export type ForaDaContagem = { nome: ItemDaBusca[]; titulo: ItemDaBusca[]; adversario: ItemDaBusca[] };

/** O que cita o termo sem ser da abertura reconhecida, cada partida no primeiro motivo que servir. */
export function foraDaContagem(busca: string, reconhecida: Reconhecida, itens: ItemDaBusca[]): ForaDaContagem {
  const completo = palavrasDaBusca(busca);
  // "abertura do bispo" procura a frase toda: "bispo" sozinho está em título demais.
  const curto = semTipos(completo);
  const termo = eComum(curto) ? completo : curto;
  const dentro = new Set(reconhecida.itens);
  const fora: ForaDaContagem = { nome: [], titulo: [], adversario: [] };
  for (const i of itens) {
    if (dentro.has(i)) continue;
    const { pt, en } = nomesDe(i);
    const mesmoNome =
      temFrase(pt, termo) ||
      temFrase(en, termo) ||
      (reconhecida.nivel === "sistema" && i.f === reconhecida.familia && contem(pt, termo));
    if (mesmoNome) fora.nome.push(i);
    else if (citaNoTitulo(i, termo)) fora.titulo.push(i);
    else if (termo.join("").length >= MINIMO_NO_ADVERSARIO && nickLimpo(i.v).includes(termo.join(" "))) fora.adversario.push(i);
  }
  return fora;
}

const NOME_DA_FAMILIA = new Map(FAMILIAS.map((f) => [f.slug, f.nome]));

export type ResultadoDaBusca = {
  /** O que o termo quer dizer, mesmo quando a pessoa pediu texto livre. */
  reconhecida?: Reconhecida;
  /** A abertura que está contando; ausente em texto livre. */
  abertura?: Reconhecida;
  itens: ItemDaBusca[];
  fora?: ForaDaContagem;
};

/** A regra única da busca geral, das páginas de família e da temporada: conta pela abertura, ou por texto livre. */
export function buscarPartidas(busca: string, itens: ItemDaBusca[], textoLivre = false): ResultadoDaBusca {
  const reconhecida = reconhecerAbertura(busca, itens);
  if (reconhecida && !textoLivre) {
    return { reconhecida, abertura: reconhecida, itens: reconhecida.itens, fora: foraDaContagem(busca, reconhecida, itens) };
  }
  const termo = normalizar(busca);
  const comTexto = (i: ItemDaBusca) =>
    combinaTodas(`${i.a} ${i.ao} ${i.v} ${i.ti} ${NOME_DA_FAMILIA.get(i.f) ?? ""}`, termo);
  return { reconhecida, itens: termo ? itens.filter(comTexto) : itens };
}
