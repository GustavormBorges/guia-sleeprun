import { describe, expect, it } from "vitest";
import type { AnaliseDaPartida } from "./analiseDaPartida";
import type { PartidaDaPessoa } from "./chessCom";
import type { ConceitoDoErro } from "./conceitoDoErro";
import { andamentoDoCurso, montarCurso, type Curso } from "./cursoPessoal";
import { diagnosticar } from "./diagnostico";
import { agruparConceitos } from "./diagnosticoPorConceito";
import type { ErroGuardado } from "./errosParaRever";
import { paraItemDaBusca, todasAsPartidas } from "./indice";
import { licoesDe } from "./licoesDosConceitos";
import type { Cor, Resultado } from "./placar";
import type { Motivo } from "./revisao";
import { chaveDaPartida } from "./vistos";

const INDICE = todasAsPartidas().map(paraItemDaBusca);
const doId = new Map(INDICE.map((i) => [chaveDaPartida(i.lp), i]));
const ALAPIN = "Alapin Sicilian Defense 2...Nc6";
const ESCOCESA = "Scotch Game 3...exd4 4.Nxd4 Nf6";
const CARO = "Caro Kann Defense Advance Variation";
const GARFO: ConceitoDoErro = { tatica: "garfo", sofreu: true };
const PENDURADA: ConceitoDoErro = { tatica: "pendurada", sofreu: true };

const jogar = (...lista: Array<[string, Cor, Resultado]>): PartidaDaPessoa[] =>
  lista.map(([abertura, cor, resultado], i) => ({ link: `${i}`, abertura, cor, resultado, fim: 1000 - i, como: "", lances: [], movimentos: [] }));
/** Escocesa: 5 vitórias (5 pontos). Alapin: 2 derrotas (4 pontos). Caro-Kann: 1 derrota. */
const PARTIDAS = jogar(...Array.from({ length: 5 }, (): [string, Cor, Resultado] => [ESCOCESA, "brancas", "vitoria"]), [ALAPIN, "pretas", "derrota"], [ALAPIN, "pretas", "derrota"], [CARO, "brancas", "derrota"]);
const erro = (id: string, conceito = GARFO, queda = 30): ErroGuardado => ({ id, link: id, fim: 1, abertura: "", jogados: "", melhor: "", conceito, queda, acertos: 0, volta: 0, tentado: 0 });

type Opcoes = { partidas?: PartidaDaPessoa[]; conceitos?: ConceitoDoErro[]; vistos?: string[]; revisao?: Array<[string, Motivo]>; erros?: ErroGuardado[] };
function montar({ partidas = PARTIDAS, conceitos = [], vistos = [], revisao = [], erros = [] }: Opcoes = {}) {
  const [v, r] = [new Set(vistos), new Map(revisao)];
  const analise = (p: PartidaDaPessoa): AnaliseDaPartida | undefined => {
    const c = conceitos[Number(p.link)];
    return c && { virada: null, final: 0, erros: [{ passo: 1, antes: { cp: 0 }, depois: { cp: -500 }, queda: 30, melhor: "a2a3", conceito: c }] };
  };
  return montarCurso({ diagnostico: diagnosticar(partidas, INDICE, v, r), conceitos: agruparConceitos(partidas, analise), analisadas: conceitos.length, erros, indice: INDICE, vistos: v, revisao: r, em: 100 });
}
const itens = (c: Curso | null) => c!.capitulos.flatMap((k) => k.itens);
const familias = (c: Curso | null) => itens(c).map((i) => `${doId.get(i.id)!.f} ${doId.get(i.id)!.c}`);

describe("montarCurso", () => {
  it("só por abertura: começa pela que mais perdeu, não pela que mais jogou, em 3 capítulos de 2", () => {
    const c = montar();
    expect(c!.titulo).toBe("Seu curso de Defesa Siciliana de pretas");
    expect(familias(c)).toEqual([...Array(4).fill("siciliana p"), ...Array(2).fill("caro-kann b")]);
    expect(c!.capitulos.map((k) => k.itens.length)).toEqual([2, 2, 2]);
    expect(c!.depois).toContain("Abertura Escocesa de brancas");
    expect(c!.base).toBe("Montado das suas últimas 8 partidas, só pelas aberturas.");
  });

  it("todo episódio tem vídeo no minuto da partida, a cor da pessoa e um motivo; nenhum se repete", () => {
    const c = montar({ conceitos: [GARFO, PENDURADA] });
    expect(itens(c)).toHaveLength(8);
    for (const i of itens(c)) {
      const item = doId.get(i.id)!;
      expect(item.vi && item.ini !== undefined && !item.an, i.id).toBe(true);
      expect(i.motivo).toMatch(/\.$/);
      expect(i.motivo).not.toMatch(/ponto fraco|rating|melhorar/i);
    }
    expect(new Set(itens(c).map((i) => `${doId.get(i.id)!.t}-${doId.get(i.id)!.e}`)).size).toBe(8);
  });

  it("os motivos dizem a conta do diagnóstico e o capítulo", () => {
    const [primeiro, segundo] = itens(montar());
    expect(primeiro.motivo).toBe("Defesa Siciliana de pretas: 2 das suas últimas 8 partidas, com 2 derrotas.");
    expect(segundo.motivo).toBe("Mais uma de Defesa Siciliana de pretas, em Alapin (2.c3).");
  });

  it("com conceito provado, entram duas lições, uma por capítulo; sem conceito, nenhuma", () => {
    const c = montar({ conceitos: [GARFO, PENDURADA, GARFO] });
    expect(c!.capitulos.map((k) => k.itens.filter((i) => i.licao).length)).toEqual([1, 1, 0]);
    expect(c!.capitulos[0].itens.at(-1)).toMatchObject({ licao: licoesDe(GARFO)[0].texto, motivo: "Garfo: apareceu nos seus erros em 2 de 3 partidas analisadas." });
    expect(itens(montar()).some((i) => i.licao)).toBe(false);
  });

  it("o marcado para rever vem primeiro, mesmo já visto; o já visto fica de fora", () => {
    const antes = itens(montar()).map((i) => i.id);
    const c = montar({ vistos: [antes[0], antes[5]], revisao: [[antes[5], "rever"]] });
    expect(itens(c)[0].id).toBe(antes[5]);
    expect(itens(c)[0].motivo).toMatch(/^Você marcou para rever\. /);
    expect(itens(c).map((i) => i.id)).not.toContain(antes[0]);
  });

  it("um capítulo da abertura de cada vez: não volta a um capítulo já deixado", () => {
    const c = montar({ partidas: jogar(["Vienna Game", "brancas", "derrota"]) });
    const capitulos = itens(c).map((i) => doId.get(i.id)!.a);
    expect(capitulos.length).toBeGreaterThan(2);
    const trocas = capitulos.filter((x, i) => x !== capitulos[i - 1]);
    expect(new Set(trocas).size).toBe(trocas.length);
  });

  it("cada capítulo leva um erro, de preferência do conceito da lição dele", () => {
    const c = montar({ conceitos: [GARFO, PENDURADA], erros: [erro("a", PENDURADA, 60), erro("b", GARFO, 20), erro("c", PENDURADA, 10), erro("d")] });
    const licoes = c!.capitulos.map((k) => k.itens.find((i) => i.licao)?.motivo.split(":")[0]);
    expect(licoes.slice(0, 2).sort()).toEqual(["Garfo", "Peça pendurada"]);
    expect(c!.capitulos[licoes.indexOf("Garfo")].erro).toBe("b");
    expect(c!.capitulos[licoes.indexOf("Peça pendurada")].erro).toBe("a");
  });

  it("nada para estudar: abertura que o Guia não cobre, ou tudo visto", () => {
    expect(montar({ partidas: jogar(["", "brancas", "derrota"]) })).toBeNull();
    expect(montar({ vistos: [...doId.keys()] })).toBeNull();
    expect(montar({ vistos: [...doId.keys()], erros: [erro("a")] })).toMatchObject({ titulo: "Seus erros para rever", capitulos: [{ itens: [], erro: "a" }] });
  });
});

describe("andamentoDoCurso", () => {
  const curso: Curso = { em: 100, titulo: "", base: "", depois: [], capitulos: [{ itens: [{ id: "1", motivo: "" }, { id: "2", motivo: "" }], erro: "e" }, { itens: [{ id: "3", motivo: "" }] }] };
  const ver = (vistos: string[], revisao: Array<[string, Motivo]> = [], tentado = 0) => andamentoDoCurso(curso, new Set(vistos), new Map(revisao), [{ ...erro("e"), tentado }]);

  it("visto sai da frente e continua contado", () => {
    expect(ver([])).toMatchObject({ vistos: 0, episodios: 3, atual: 0, proxima: "1" });
    expect(ver(["1"])).toMatchObject({ vistos: 1, episodios: 3, atual: 0, proxima: "2" });
  });
  it("o capítulo só acaba com o erro tentado depois de montar", () => {
    expect(ver(["1", "2"], [], 99).atual).toBe(0);
    expect(ver(["1", "2"], [], 100).atual).toBe(1);
  });
  it("marcado para rever volta para a frente e reabre o capítulo", () => {
    expect(ver(["1", "2", "3"], [["2", "confuso"]], 200)).toMatchObject({ proxima: "2", atual: 0, paraRever: 1, vistos: 3 });
  });
  it("terminado: sem próxima e sem capítulo da vez", () => {
    expect(ver(["1", "2", "3"], [], 200)).toMatchObject({ proxima: null, atual: null, prontos: [true, true] });
  });
  it("erro que não está mais guardado não prende o capítulo", () => {
    expect(andamentoDoCurso(curso, new Set(["1", "2"]), new Map(), []).atual).toBe(1);
  });
});
