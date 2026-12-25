import { describe, expect, it } from "vitest";
import { FAMILIAS, familiaDaAbertura, nomeSemLances } from "./aberturas";
import { estatisticasPorFamilia, todasAsPartidas } from "./indice";

describe("nomeSemLances", () => {
  it("tira os lances no fim do nome", () => {
    expect(nomeSemLances("Van t Kruijs Opening 1...e5")).toBe("Van t Kruijs Opening");
    expect(nomeSemLances("Scotch Game 3.Nf3")).toBe("Scotch Game");
    expect(nomeSemLances("Caro Kann Defense Advance Tal Variation...6.Qxd3 e6")).toBe(
      "Caro Kann Defense Advance Tal Variation",
    );
  });

  it("mantém números que fazem parte do nome", () => {
    expect(nomeSemLances("Caro Kann Defense Advance Short Variation with 4 Nf3")).toBe(
      "Caro Kann Defense Advance Short Variation with 4 Nf3",
    );
    expect(nomeSemLances("Caro Kann Defense Advance Short Variation with 4 Nf3...e6")).toBe(
      "Caro Kann Defense Advance Short Variation with 4 Nf3",
    );
  });
});

describe("familiaDaAbertura", () => {
  it.each([
    ["Alapin Sicilian Defense", "siciliana"],
    ["Sicilian Defense Smith Morra Gambit", "siciliana"],
    ["Indian Game East Indian London System", "londres"],
    ["Four Knights Game Scotch Variation Accepted", "quatro-cavalos"],
    ["Bishops Opening Berlin Defense", "bispo"],
    ["Scotch Game Classical Variation", "escocesa"],
    ["Kings Indian Defense Normal Variation", "india-do-rei"],
    ["Petrovs Defense Classical Cozio Attack", "petrov"],
    ["Slav Defense Modern Three Knights Variation", "gambito-da-dama"],
    ["Three Knights Opening", "viena"],
    // "slav" e "nimzo" não podem pegar "Yugoslav" e "Nimzowitsch".
    ["Kings Indian Attack Yugoslav Variation", "ataque-india-do-rei"],
    ["Kings Indian Defense Fianchetto Yugoslav Panno System", "india-do-rei"],
    ["Semi Slav Defense Meran Variation", "gambito-da-dama"],
    ["Nimzowitsch Defense Declined", "peao-da-dama"],
    ["Nimzowitsch Larsen Attack Modern Variation", "flancos"],
    ["Nimzo Indian Defense Kmoch Variation", "nimzo-catala"],
    ["Queens Indian Defense Fianchetto Nimzowitsch Variation", "nimzo-catala"],
  ])("%s fica em %s", (nome, slug) => {
    expect(familiaDaAbertura(nome).slug).toBe(slug);
  });

  it("tem slugs únicos", () => {
    const slugs = FAMILIAS.map((f) => f.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("classifica quase todas as partidas da planilha fora de 'Outras aberturas'", () => {
    const todas = todasAsPartidas();
    const outras = todas.filter((p) => p.familia.slug === "outras");
    expect(todas.length).toBe(1546);
    expect(outras.length).toBeLessThanOrEqual(3);
  });
});

// CARACTERIZAÇÃO: registra a classificação de todos os nomes e os totais por família. Siciliana,
// flancos e Peão da Dama já foram corrigidos; o que ainda está errado vem marcado como ERRADO.
// Ao mudar a taxonomia, atualize estes valores de propósito e confira no diff quais nomes mudaram.
describe("caracterização da classificação atual", () => {
  const todas = todasAsPartidas();
  /** Quantas partidas há de cada nome sem lances. */
  const porNome = new Map<string, number>();
  for (const p of todas) porNome.set(p.aberturaLimpa, (porNome.get(p.aberturaLimpa) ?? 0) + 1);

  const contar = (nomes: string[]) => todas.filter((p) => nomes.includes(p.aberturaLimpa));
  const familiasDe = (nomes: string[]) => [...new Set(contar(nomes).map((p) => p.familia.slug))];

  it("cada uma das 1546 partidas cai em exatamente uma família", () => {
    const links = estatisticasPorFamilia(todas).flatMap((e) => e.partidas.map((p) => p.linkPartida));
    expect(links).toHaveLength(1546);
    expect(new Set(links).size).toBe(1546);
  });

  it("os 544 nomes sem lances continuam na mesma família", async () => {
    expect(porNome.size).toBe(544);
    const linhas = [...porNome]
      .map(([nome, n]) => `${familiaDaAbertura(nome).slug}\t${n}\t${nome}`)
      .sort();
    await expect(`${linhas.join("\n")}\n`).toMatchFileSnapshot("./__snapshots__/classificacao-atual.tsv");
  });

  it("totais atuais por família", () => {
    expect(
      Object.fromEntries(estatisticasPorFamilia(todas).map((e) => [e.familia.slug, e.partidas.length])),
    ).toEqual({
      siciliana: 266, // só 1.e4 c5
      "peao-da-dama": 108,
      "gambito-da-dama": 98,
      "india-do-rei": 94,
      escocesa: 91,
      "caro-kann": 83,
      flancos: 87, // com as 17 Sicilianas Invertidas (1.c4 e5) e o Réti Sicilian Invitation
      francesa: 75,
      petrov: 68,
      "quatro-cavalos": 57,
      "peao-do-rei": 55,
      escandinava: 53,
      londres: 50,
      "pirc-moderna": 48,
      "ruy-lopez": 42,
      "gambitos-raros": 39, // ERRADO em conceito: junta aberturas sem parentesco
      "nimzo-catala": 36,
      italiana: 34,
      philidor: 32,
      "grunfeld-benoni": 29,
      viena: 25,
      bispo: 18,
      centro: 18,
      alekhine: 14,
      "ataque-india-do-rei": 13,
      "gambito-do-rei": 12,
      outras: 1,
    });
  });

  it("Caro-Kann: 83 partidas, todas com o nome começando por Caro Kann", () => {
    const caro = todas.filter((p) => p.familia.slug === "caro-kann");
    expect(caro).toHaveLength(83);
    expect(caro.every((p) => p.aberturaLimpa.startsWith("Caro Kann Defense"))).toBe(true);
  });

  const ALAPIN = {
    "Alapin Sicilian Defense": 33,
    "Alapin Sicilian Defense Barmen Defense": 5,
    "Alapin Sicilian Defense Stoltz Attack": 2,
    "Alapin Sicilian Defense Barmen Milner Barry Attack": 2,
    "Alapin Sicilian Defense Barmen Modern Line": 1,
  };
  const ADIADA = "Sicilian Defense Delayed Alapin Variation";
  const FORMACAO = "Sicilian Defense Smith Morra Gambit Declined Alapin Formation";
  const HOLANDESA = "Dutch Defense Alapin Variation Anti Modern Variation";
  const ESLAVA = "Slav Defense Modern Alapin Variation Czech Dutch Main Line";

  it("Alapin: nome-base e subvariantes, na Siciliana", () => {
    for (const [nome, n] of Object.entries(ALAPIN)) expect(porNome.get(nome), nome).toBe(n);
    expect(familiasDe(Object.keys(ALAPIN))).toEqual(["siciliana"]);
  });

  it("Alapin canônica (decidida): 47 partidas, 25 de brancas e 22 de pretas", () => {
    const canonica = contar([...Object.keys(ALAPIN), ADIADA]);
    expect(porNome.get(ADIADA)).toBe(4);
    expect(canonica).toHaveLength(47);
    expect(canonica.filter((p) => p.cor === "brancas")).toHaveLength(25);
    expect(canonica.filter((p) => p.cor === "pretas")).toHaveLength(22);
  });

  it("homônimos e a formação do Smith-Morra ficam fora da Alapin canônica", () => {
    expect(familiasDe([FORMACAO])).toEqual(["siciliana"]);
    expect(familiasDe([HOLANDESA])).toEqual(["gambitos-raros"]);
    expect(familiasDe([ESLAVA])).toEqual(["gambito-da-dama"]);
    for (const nome of [FORMACAO, HOLANDESA, ESLAVA]) expect(porNome.get(nome), nome).toBe(1);
    // Nenhum outro nome com "Alapin" existe: um novo precisa ser decidido aqui.
    const comAlapin = [...porNome.keys()].filter((n) => n.includes("Alapin")).sort();
    expect(comAlapin).toEqual([...Object.keys(ALAPIN), ADIADA, FORMACAO, HOLANDESA, ESLAVA].sort());
  });

  it("Siciliana Invertida (Inglesa) e Réti ficam em flancos, não na Siciliana", () => {
    const invertidas = [
      "English Opening Reversed Sicilian Closed",
      "English Opening Reversed Sicilian Variation",
      "English Opening Reversed Sicilian Troger Defense",
    ];
    expect(contar(invertidas)).toHaveLength(17);
    expect(contar(["Reti Opening Sicilian Invitation"])).toHaveLength(1);
    expect(familiasDe([...invertidas, "Reti Opening Sicilian Invitation"])).toEqual(["flancos"]);
    const siciliana = todas.filter((p) => p.familia.slug === "siciliana");
    expect(siciliana.filter((p) => !/^(Alapin |Closed )?Sicilian Defense/.test(p.aberturaLimpa))).toEqual([]);
  });

  it("Queens Pawn Opening com English Defense ou Zukertort fica no Peão da Dama", () => {
    const nomes = [
      "Queens Pawn Opening English Defense",
      "Queens Pawn Opening Zukertort Variation",
      "Queens Pawn Opening Zukertort Chigorin Variation",
    ];
    expect(contar(nomes)).toHaveLength(7);
    expect(familiasDe(nomes)).toEqual(["peao-da-dama"]);
  });
});
