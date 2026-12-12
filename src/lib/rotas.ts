/**
 * Memória de navegação do site (por aba, em sessionStorage), para o botão "Voltar" da página do
 * episódio levar de volta à busca exatamente como estava: mesmos filtros e mesma altura da rolagem.
 * Tudo é opcional: se o navegador não deixar guardar, o botão simplesmente não aparece.
 */

const CHAVE_ROTAS = "guia-rotas";
const CHAVE_BUSCAS = "guia-buscas";
const CHAVE_ROLAGEM = "guia-rolagem";
const CHAVE_RESTAURAR = "guia-restaurar";
const MAX_ROTAS = 20;

const EPISODIO = /^\/temporada\/\d+\/episodio\//;
/** Páginas que não servem como "lugar de onde voltar". */
const SEM_VOLTA = /^\/creditos\/?$/;

function ler<T>(chave: string, padrao: T): T {
  try {
    const texto = sessionStorage.getItem(chave);
    return texto ? (JSON.parse(texto) as T) : padrao;
  } catch {
    return padrao;
  }
}

function gravar(chave: string, valor: unknown): void {
  try {
    sessionStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Sem armazenamento (modo privado, cota cheia): o site funciona do mesmo jeito.
  }
}

/** Registra que a pessoa está em `rota`. `abertura` é a primeira chamada depois de abrir o site (carga completa). */
export function registrarRota(rota: string, abertura: boolean): void {
  let rotas = ler<string[]>(CHAVE_ROTAS, []);
  if (abertura) {
    // Quem digitou o endereço ou veio de outro site começa um trajeto novo; recarregar a página não.
    const tipo = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
    if (tipo === "navigate") rotas = [];
  }
  if (rotas[rotas.length - 1] !== rota) rotas.push(rota);
  gravar(CHAVE_ROTAS, rotas.slice(-MAX_ROTAS));
}

/** Guarda os filtros (a parte "?...") da página `rota`, para poder voltar a ela do mesmo jeito. */
export function guardarFiltros(rota: string, busca: string): void {
  gravar(CHAVE_BUSCAS, { ...ler<Record<string, string>>(CHAVE_BUSCAS, {}), [rota]: busca });
}

/** Guarda a altura da rolagem da página `rota` (chamado ao clicar num link, antes de sair). */
export function guardarRolagem(rota: string, y: number): void {
  gravar(CHAVE_ROLAGEM, { ...ler<Record<string, number>>(CHAVE_ROLAGEM, {}), [rota]: Math.round(y) });
}

/** Marca que o próximo carregamento de página é uma volta, e deve devolver a rolagem. */
export function pedirRestauracao(): void {
  gravar(CHAVE_RESTAURAR, true);
}

/** Se a volta foi pedida, devolve (uma vez só) a rolagem guardada para `rota`. */
export function rolagemParaRestaurar(rota: string): number | null {
  if (!ler<boolean>(CHAVE_RESTAURAR, false)) return null;
  gravar(CHAVE_RESTAURAR, false);
  return ler<Record<string, number>>(CHAVE_ROLAGEM, {})[rota] ?? null;
}

export type Origem = { rota: string; href: string };

/**
 * A última página de lista (busca, aberturas, falas, temporada...) que a pessoa viu antes de chegar
 * ao episódio atual, com os filtros que ela tinha. Pular entre episódios não apaga a origem.
 */
export function origemDe(atual: string): Origem | null {
  const rotas = ler<string[]>(CHAVE_ROTAS, []);
  for (let i = rotas.length - 1; i >= 0; i--) {
    const rota = rotas[i];
    if (rota === atual || EPISODIO.test(rota) || SEM_VOLTA.test(rota)) continue;
    return { rota, href: rota + (ler<Record<string, string>>(CHAVE_BUSCAS, {})[rota] ?? "") };
  }
  return null;
}

/** Nome da página de origem, para o texto do botão. */
export function rotuloDaOrigem(rota: string): string {
  if (rota === "/") return "o início";
  if (rota.startsWith("/busca")) return "a busca";
  if (/^\/aberturas\/?$/.test(rota)) return "as aberturas";
  if (rota.startsWith("/aberturas/")) return "a abertura";
  if (rota.startsWith("/falas")) return "a busca nas falas";
  const t = /^\/temporada\/(\d+)\/?$/.exec(rota);
  return t ? `a temporada ${t[1]}` : "a página anterior";
}
