import { describe, expect, it } from "vitest";
import {
  CONCEITOS,
  FAIXAS,
  acharConceito,
  conceitosDaRegra,
  ehBordao,
  faixaDoRating,
  mediana,
  semAcentos,
} from "./conceitos";
import { escolherDestaques, indiceDeConceitos, type Licao } from "./indiceDeConceitos";

describe("faixaDoRating", () => {
  it("usa o início de cada faixa", () => {
    expect(faixaDoRating(450)).toBe("400-800");
    expect(faixaDoRating(799)).toBe("400-800");
    expect(faixaDoRating(800)).toBe("800-1200");
    expect(faixaDoRating(1199)).toBe("800-1200");
    expect(faixaDoRating(1200)).toBe("1200-1600");
    expect(faixaDoRating(1600)).toBe("1600+");
    expect(faixaDoRating(2100)).toBe("1600+");
  });
});

describe("mediana", () => {
  it("lida com lista vazia, ímpar e par", () => {
    expect(mediana([])).toBeNull();
    expect(mediana([900, 500, 700])).toBe(700);
    expect(mediana([500, 900])).toBe(700);
  });
});

describe("conceitosDaRegra", () => {
  it("acha o conceito ignorando acentos e maiúsculas", () => {
    const slugs = conceitosDaRegra("Faça o ROQUE cedo para deixar o rei em segurança.").map((a) => a.slug);
    expect(slugs).toContain("roque-e-seguranca-do-rei");
  });

  it("uma regra pode ter mais de um conceito", () => {
    const slugs = conceitosDaRegra("Cuidado com a cravada e com o garfo de cavalo.").map((a) => a.slug);
    expect(slugs).toEqual(expect.arrayContaining(["cravadas", "garfos"]));
  });

  it("ignora palavras-chave que só aparecem depois do começo do texto", () => {
    const longa = `${"Mantenha a calma e pense devagar. ".repeat(8)}roque`;
    expect(conceitosDaRegra(longa).map((a) => a.slug)).not.toContain("roque-e-seguranca-do-rei");
  });

  // Trechos reais dos resumos que caíam no conceito errado.
  it.each([
    ["roque-e-seguranca-do-rei", "Troque torres quando estiver com vantagem."],
    ["armadilhas", "O cavalo em c6 costuma atrapalhar o peão de c."],
    ["armadilhas", "Precisão alta isolada não prova trapaça."],
    ["armadilhas", "Um movimento contraproducente do adversário."],
    ["mates", "Evite lances da preguiça para não deixar escapar arremates táticos."],
    ["mates", "Vantagem material ajuda no final."],
    ["finais", "Ao desenvolver um cavalo, pense sempre no endereço final dele."],
    ["taticas-avancadas", "Confira onde você desviou da teoria."],
    ["estrutura-de-peoes", "Em aberturas de peão-dama, avance o peão de c antes do cavalo."],
    ["mentalidade-e-estudo", "Lance esquisito merece desconfiança."],
    ["seguranca-das-pecas", "Só jogue b5 quando o branco realmente tiver ameaçando tomar em c6."],
  ])("palavra maior ou de outro sentido não conta em %s: %s", (slug, texto) => {
    expect(conceitosDaRegra(texto).map((a) => a.slug)).not.toContain(slug);
  });

  it.each([
    ["roque-e-seguranca-do-rei", "Roques opostos: o ataque reina."],
    ["roque-e-seguranca-do-rei", "A insegurança do rei vale mais que um peão."],
    ["seguranca-das-pecas", "Hábito antipendurada em todo lance."],
    ["garfos", "Procure sempre ataques duplos."],
    ["cravadas", "Jogue De7 para descravar o cavalo."],
    ["taticas-avancadas", "Lances intermediários ganham tempo."],
    ["sacrificios", "Responda ao gambito com um contragambito."],
    ["mates", "Procure mates forçados."],
    ["peoes-passados", "O cavalo é a peça mais útil na subpromoção."],
    ["calculo", "Volte do começo e recalcule do zero."],
    ["estrutura-de-peoes", "Estude todas as estruturas de peões."],
    ["finais", "No final com torre na sétima, não tenha pressa."],
  ])("plural e palavra da mesma família contam em %s: %s", (slug, texto) => {
    expect(conceitosDaRegra(texto).map((a) => a.slug)).toContain(slug);
  });

  it("não parte a palavra no limite do começo: 'material' não vira 'mate', e 'mates' inteiro conta", () => {
    const ate = (palavra: string, corte: number) => `${"a ".repeat(100).slice(0, 150 - corte)}${palavra} e mais`;
    expect(ate("material", 4).slice(0, 150).endsWith(" mate")).toBe(true);
    expect(conceitosDaRegra(ate("material", 4))).toEqual([]);
    expect(conceitosDaRegra(ate("mates", 4)).map((a) => a.slug)).toEqual(["mates"]);
    expect(conceitosDaRegra(ate("mates", 0))).toEqual([]);
  });

  it("texto sem palavra-chave não tem conceito", () => {
    expect(conceitosDaRegra("Jogue bonito.")).toEqual([]);
  });
});

it("nas lições de verdade, todo conceito é achado no início de uma palavra", () => {
  for (const [slug, porFaixa] of indiceDeConceitos())
    for (const { destaques, episodios, licoes } of porFaixa.values()) {
      expect(licoes).toBeGreaterThanOrEqual(episodios.length);
      for (const l of destaques) expect(semAcentos(l.texto)[l.posicao - 1] ?? " ", `${slug}: ${l.texto}`).not.toMatch(/\w/);
    }
});

describe("ehBordao", () => {
  it("separa bordões e frases-gatilho das lições", () => {
    expect(ehBordao("Bordões/frases-gatilho: 'bora que bora'")).toBe(true);
    expect(ehBordao("Frase-gatilho do episódio")).toBe(true);
    expect(ehBordao("Troque as damas quando estiver ganhando")).toBe(false);
  });
});

describe("tabela de conceitos", () => {
  it("tem slugs únicos e nenhuma palavra-chave que case com texto vazio", () => {
    const slugs = CONCEITOS.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const c of CONCEITOS) expect(c.padrao.test("")).toBe(false);
  });

  it("acharConceito devolve o conceito pelo slug", () => {
    expect(acharConceito("garfos")?.nome).toMatch(/Garfos/);
    expect(acharConceito("nao-existe")).toBeUndefined();
  });

  it("as faixas cobrem todo rating sem sobrepor", () => {
    const minimos = FAIXAS.map((f) => f.min);
    expect([...minimos].sort((a, b) => a - b)).toEqual(minimos);
  });
});

const licao = (episodio: number, posicao: number, texto = "x".repeat(10), temporada = 1): Licao => ({
  temporada,
  episodio,
  titulo: "t",
  rating: 700,
  texto,
  posicao,
});

describe("escolherDestaques", () => {
  it("fica com uma lição por episódio, a mais central", () => {
    const r = escolherDestaques([licao(1, 40, "longa regra"), licao(1, 5, "central"), licao(2, 10)]);
    expect(r.map((l) => l.texto)).toEqual(["central", "xxxxxxxxxx"]);
  });

  it("ordena por posição e respeita o limite", () => {
    const r = escolherDestaques([licao(1, 30), licao(2, 10), licao(3, 20)], 2);
    expect(r.map((l) => l.episodio)).toEqual([2, 3]);
  });

  it("limita a duas lições por temporada para variar a origem", () => {
    const r = escolherDestaques([licao(1, 1), licao(2, 2), licao(3, 3), licao(1, 4, "x", 2)]);
    expect(r.map((l) => `${l.temporada}:${l.episodio}`)).toEqual(["1:1", "1:2", "2:1"]);
  });

  it("episódios de temporadas diferentes não se misturam", () => {
    const r = escolherDestaques([licao(1, 5, "a", 1), licao(1, 6, "b", 2)]);
    expect(r).toHaveLength(2);
  });
});
