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

// CARACTERIZAÇÃO: registra a classificação de todos os nomes e os totais por família. O que
// ainda está errado vem marcado como ERRADO, e os casos discutíveis, como AMBIGUIDADE CONHECIDA.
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
      "peao-da-dama": 109,
      "gambito-da-dama": 98,
      "india-do-rei": 91,
      escocesa: 95,
      "caro-kann": 83,
      flancos: 121, // toda Inglesa, Réti (menos o Ataque Índio do Rei) e Bird
      francesa: 77,
      petrov: 68,
      "quatro-cavalos": 55,
      "peao-do-rei": 55,
      escandinava: 41,
      londres: 51,
      "pirc-moderna": 40,
      "ruy-lopez": 42,
      "gambitos-raros": 28, // ERRADO em conceito: junta aberturas sem parentesco
      "nimzo-catala": 33,
      italiana: 28,
      philidor: 32,
      "grunfeld-benoni": 27,
      viena: 25,
      bispo: 18,
      centro: 18,
      alekhine: 16,
      "ataque-india-do-rei": 13,
      "gambito-do-rei": 15,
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

  it.each([
    [/^(English|Reti|Birds) Opening(?!.*Kings Indian Attack)/, "flancos"],
    [/^Scotch Game/, "escocesa"],
    [/^Kings Gambit/, "gambito-do-rei"],
    [/^Alekhines Defense/, "alekhine"],
    [/^French Defense/, "francesa"],
    [/^Tarrasch Defense/, "gambito-da-dama"],
    [/^Englund Gambit/, "gambitos-raros"],
    [/^(Torre Attack|Nimzowitsch Defense)/, "peao-da-dama"],
    // Exceção: sistemas ficam na família do sistema, qualquer que seja o começo do nome.
    [/London System|Accelerated London/, "londres"],
    [/^(Reti Opening )?Kings Indian Attack (?!French)/, "ataque-india-do-rei"],
  ])("a família vem da abertura que encabeça o nome: %s em %s", (inicio, slug) => {
    expect(familiasDe([...porNome.keys()].filter((n) => inicio.test(n)))).toEqual([slug]);
  });

  // AMBIGUIDADE CONHECIDA, não erro novo: estes nomes cabem em duas famílias e foram mantidos de
  // propósito onde estavam. A planilha não traz os lances completos para decidir; rever com o PGN.
  it.each([
    // Mesma posição do Quatro Cavalos, variação Italiana, por outra ordem de lances.
    ["Giuoco Piano Game Four Knights Game", "quatro-cavalos", 1],
    ["Giuoco Piano Game Giuoco Pianissimo Italian Four Knights Variation", "quatro-cavalos", 1],
    // Híbrido de Bispo e Viena, pelo próprio nome.
    ["Bishops Opening Berlin Vienna Hybrid Variation", "viena", 2],
    ["Bishops Opening Berlin Vienna Hybrid Hromadka Variation", "viena", 1],
    // O nome começa por Gambito da Dama, mas o sistema é o da Catalã.
    ["Queens Gambit Declined Catalan Opening", "gambito-da-dama", 3],
    // Esquema da Catalã, mas o nome sugere que falta c4.
    ["Queens Pawn Opening Pseudo Catalan Variation", "nimzo-catala", 2],
    // Ataque Índio do Rei contra a Francesa: a Francesa também tem a variação de mesmo nome.
    ["Kings Indian Attack French Variation", "francesa", 1],
    // Peão da Dama ou estrutura de Eslava.
    ["Queens Pawn Opening Anglo Slav Opening", "gambito-da-dama", 1],
    // Evita a Nimzo-Índia; poderia ficar com os jogos índios.
    ["Indian Game East Indian Anti Nimzo Indian Variation", "nimzo-catala", 1],
    // Sistema Colle, que tem outras partidas no Peão da Dama.
    ["Indian Game East Indian Colle System", "india-do-rei", 1],
    // 1.e4 a6: fica com as outras irregulares, não no Peão do Rei.
    ["Kings Pawn Opening St George Defense", "peao-da-dama", 1],
  ])("ambiguidade conhecida: %s fica em %s", (nome, slug, n) => {
    expect(porNome.get(nome)).toBe(n);
    expect(familiasDe([nome])).toEqual([slug]);
  });
});
