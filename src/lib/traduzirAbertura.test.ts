import { describe, expect, it } from "vitest";
import { filtrarPartidas, normalizar } from "./busca";
import type { Partida } from "./dados";
import { estatisticasPorFamilia, paraItemDaBusca, todasAsPartidas } from "./indice";
import { traduzirAbertura } from "./traduzirAbertura";

describe("traduzirAbertura", () => {
  it.each([
    ["Sicilian Defense", "Defesa Siciliana"],
    ["Sicilian Defense Bowdler Attack 2...Nc6", "Defesa Siciliana, Ataque Bowdler"],
    ["Scotch Game 3...exd4 4.Nxd4", "Jogo Escocês"],
    ["Italian Game", "Jogo Italiano"],
    ["Kings Gambit Accepted Kings Knight Gambit", "Gambito do Rei Aceito, Gambito do Cavalo do Rei"],
    ["Queens Gambit Declined Exchange Variation", "Gambito da Dama Recusado, Variação da Troca"],
    ["Caro Kann Defense Advance Variation", "Defesa Caro-Kann, Variação do Avanço"],
    ["Kings Indian Defense Orthodox Variation", "Defesa Índia do Rei, Variação Ortodoxa"],
    ["Queens Pawn Opening Accelerated London System", "Abertura do Peão da Dama, Sistema Londres Acelerado"],
    ["Sicilian Defense Smith Morra Gambit", "Defesa Siciliana, Gambito Smith-Morra"],
    ["Italian Game Fried Liver Attack", "Jogo Italiano, Ataque Fegatello"],
    ["Sicilian Defense Open Variation", "Defesa Siciliana, Variação Aberta"],
    ["Indian Game East Indian Anti Nimzo Indian Variation", "Jogo Índio, Variação Anti-Nimzo-Índia Índia Oriental"],
    ["Ruy Lopez Opening Morphy Defense Open", "Abertura Ruy Lopez, Defesa Morphy Aberta"],
    ["Closed Sicilian Defense Portland Attack", "Defesa Siciliana Fechada, Ataque Portland"],
    ["Alapin Sicilian Defense", "Defesa Siciliana Alapin"],
    ["Nimzo Indian Defense", "Defesa Nimzo-Índia"],
    ["Queens Gambit Declined Semi Slav Defense Accelerated Move Order", "Gambito da Dama Recusado, Defesa Semi-Eslava, Ordem de Lances Acelerada"],
    ["Sicilian Defense Open Accelerated Dragon Exchange Variation", "Defesa Siciliana Aberta, Variação da Troca do Dragão Acelerado"],
    ["Caro Kann Defense Advance Short Variation with 4 Nf3", "Defesa Caro-Kann, Variação Short do Avanço com 4 Nf3"],
  ])("%s", (original, esperado) => {
    expect(traduzirAbertura(original)).toBe(esperado);
  });

  it("mantém em inglês as palavras fora do glossário, sem inventar tradução", () => {
    expect(traduzirAbertura("Kings Pawn Opening Wayward Queen Attack")).toBe(
      "Abertura do Peão do Rei, Ataque da Dama Wayward",
    );
    expect(traduzirAbertura("Pirc Defense Lions Jaw Variation")).toBe("Defesa Pirc, Variação Lions Jaw");
    expect(traduzirAbertura("Foo Bar")).toBe("Foo Bar");
  });

  it("traduz todos os nomes dos dados sem deixar texto vazio", () => {
    for (const p of todasAsPartidas()) expect(p.aberturaTraduzida.trim()).not.toBe("");
  });
});

describe("tradução só na exibição", () => {
  const partidas = todasAsPartidas();

  it("a busca geral recebe o nome em português e o original", () => {
    const p = partidas.find((x) => x.aberturaLimpa === "Scotch Game");
    expect(p).toBeDefined();
    const item = paraItemDaBusca(p!);
    expect(item.a).toBe("Jogo Escocês");
    expect(item.ao).toBe("Scotch Game");
    expect(p!.familia.slug).toBe("escocesa");
  });

  it("as variações de cada família aparecem traduzidas e sem repetir", () => {
    for (const e of estatisticasPorFamilia(partidas)) {
      const nomes = e.variacoes.map((v) => v.nome);
      expect(new Set(nomes).size).toBe(nomes.length);
      expect(nomes.some((n) => /\b(Defense|Variation|Opening)\b/.test(n))).toBe(false);
    }
  });
});

describe("busca da temporada nos dois idiomas", () => {
  const partida = (abertura: string): Partida => ({
    linkPartida: "https://www.chess.com/game/live/1",
    linkVideo: "https://www.youtube.com/watch?v=aaaaaaaaaaa",
    abertura,
    adversario: "fulano",
    ratingKrikor: 500,
    ratingAdversario: 400,
    precisaoKrikor: 90,
    precisaoAdversario: 80,
    data: "1/1/2024",
  });
  const partidas = [partida("Scotch Game 3...exd4 4.Nxd4"), partida("Queens Gambit Declined Exchange Variation")];
  const buscar = (termo: string) => filtrarPartidas(partidas, "", normalizar(termo), "", "").map((p) => p.abertura);

  it("acha pelo nome em português", () => {
    expect(buscar("jogo escoces")).toEqual(["Scotch Game 3...exd4 4.Nxd4"]);
    expect(buscar("variação da troca")).toEqual(["Queens Gambit Declined Exchange Variation"]);
  });

  it("acha pelo nome original em inglês", () => {
    expect(buscar("scotch game")).toEqual(["Scotch Game 3...exd4 4.Nxd4"]);
    expect(buscar("exchange variation")).toEqual(["Queens Gambit Declined Exchange Variation"]);
  });

  it("o Gambito Evans aparece com o nome conhecido, não como Giuoco Piano", () => {
    expect(traduzirAbertura("Giuoco Piano Game Evans Accepted Bronstein Defense")).toBe(
      "Gambito Evans Aceito, Defesa Bronstein",
    );
    expect(traduzirAbertura("Giuoco Piano Game Evans Accepted McDonnell Defense")).toBe(
      "Gambito Evans Aceito, Defesa McDonnell",
    );
    expect(traduzirAbertura("Giuoco Piano Game Main Line")).toBe("Giuoco Piano, Linha Principal");
  });
});
