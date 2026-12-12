// Converte o transcripts.json de uma temporada do guia de lucascmrg em
// public/transcricoes/temporada_N.json, com o id do vídeo do YouTube como chave.
//
// Uso: node scripts/importar-transcricoes.mjs <temporada> <caminho/para/transcripts.json>
//
// No guia, a chave é o número do episódio; o id do vídeo vem de dados/conteudo/temporada_N.json
// (importe o conteúdo da temporada antes). Cada trecho é [segundos, texto], como nas legendas
// automáticas do YouTube. Trechos que são só "[Música]" ficam de fora.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const [temporada, origem] = process.argv.slice(2);
if (!/^[1-7]$/.test(temporada ?? "") || !origem) {
  throw new Error("Uso: node scripts/importar-transcricoes.mjs <1-7> <transcripts.json>");
}

const conteudo = JSON.parse(readFileSync(`dados/conteudo/temporada_${temporada}.json`, "utf-8"));
const idPorNumero = new Map(conteudo.map((c) => [String(c.num), c.id]));
const bruto = JSON.parse(readFileSync(origem, "utf-8"));

const saida = {};
let trechos = 0;
for (const [numero, lista] of Object.entries(bruto)) {
  const id = idPorNumero.get(numero);
  if (!id) throw new Error(`Episódio ${numero} sem conteúdo na temporada ${temporada}`);
  saida[id] = lista
    .filter(([, texto]) => texto.replace(/\[[^\]]*\]/g, "").trim() !== "")
    .map(([segundos, texto]) => [Math.round(segundos), texto.trim()]);
  trechos += saida[id].length;
}

mkdirSync("public/transcricoes", { recursive: true });
writeFileSync(`public/transcricoes/temporada_${temporada}.json`, JSON.stringify(saida));
console.log(`${Object.keys(saida).length} episódios, ${trechos} trechos -> public/transcricoes/temporada_${temporada}.json`);
