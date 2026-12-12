// Converte o episodes.json de uma temporada do guia de lucascmrg em
// dados/conteudo/temporada_N.json, só com o que o site usa.
// Ratings e faixa do guia ficam de fora de propósito: o site calcula esses
// valores a partir da planilha (no guia, os episódios 48 e 49 da T6 têm rating errado).
//
// Uso: node scripts/importar-conteudo.mjs <temporada> <caminho/para/episodes.json> [extras.json]
// `extras.json` (opcional) traz episódios que o guia não tem, só com num, id e título
// (ver scripts/extras/temporada_2.json); eles entram sem resumo.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const [temporada, origem, extras] = process.argv.slice(2);
if (!/^[1-7]$/.test(temporada ?? "") || !origem) {
  throw new Error("Uso: node scripts/importar-conteudo.mjs <1-7> <episodes.json>");
}

// O guia usa pontuação de largura total (：！？) em alguns títulos.
// Alguns títulos ainda trazem o sufixo " - SleepRun S03E01", que o site mostra à parte.
const titulo = (t) =>
  t
    .replace(/：/g, ":")
    .replace(/！/g, "!")
    .replace(/？/g, "?")
    .replace(/，/g, ",")
    .replace(/\s*[-–]\s*sleeprun\s*S\d+E\d+\s*$/i, "");

const episodios = JSON.parse(readFileSync(origem, "utf-8")).map((e) => ({
  num: e.num,
  id: e.id,
  titulo: titulo(e.short_title),
  regrasDeOuro: e.regras_de_ouro,
  errosDoAdversario: e.erros_comuns_adversario,
  padroes: e.padroes_taticos_estrategicos,
  fases: {
    abertura: e.fases_do_jogo.abertura,
    meioJogo: e.fases_do_jogo.meio_jogo,
    final: e.fases_do_jogo.final,
  },
}));

if (extras) {
  for (const e of JSON.parse(readFileSync(extras, "utf-8"))) {
    episodios.push({
      regrasDeOuro: [],
      errosDoAdversario: [],
      padroes: [],
      ...e,
    });
  }
  // Os de fora da série (num 0) vão para o fim; o site os posiciona pela planilha.
  episodios.sort((a, b) => a.num - b.num);
}

mkdirSync("dados/conteudo", { recursive: true });
const destino = `dados/conteudo/temporada_${temporada}.json`;
writeFileSync(destino, JSON.stringify(episodios, null, 1) + "\n");
console.log(`${episodios.length} episódios -> ${destino}`);
