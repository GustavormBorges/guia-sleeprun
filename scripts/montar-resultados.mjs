// Monta dados/resultados.json a partir de uma sequência de códigos, um por partida,
// na ordem das planilhas (da temporada 1 à última, linha por linha).
//
// Uso: node scripts/montar-resultados.mjs <arquivo-com-os-codigos>
//
// Cada código tem 2 letras: cor do Krikor (B = brancas, P = pretas) e resultado do ponto
// de vista dele (V = vitória, D = derrota, E = empate). Exemplo: "PV BD BE PV".
// Os códigos vêm do Chess.com (endpoint público de cada partida, que traz as peças de cada
// jogador e o resultado); veja docs/setup.md para o passo a passo da coleta.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const [arquivo] = process.argv.slice(2);
if (!arquivo) {
  throw new Error("Uso: node scripts/montar-resultados.mjs <arquivo-com-os-codigos>");
}

const codigos = readFileSync(arquivo, "utf-8").split(/\s+/).filter(Boolean);
for (const c of codigos) {
  if (!/^[BP][VDE]$/.test(c)) throw new Error(`Código inválido: ${c}`);
}

const ids = [];
for (let n = 1; existsSync(`dados/temporada_${n}.csv`); n++) {
  const csv = readFileSync(`dados/temporada_${n}.csv`, "utf-8");
  for (const linha of csv.split(/\r?\n/)) {
    const id = /chess\.com\/game\/\w+\/(\d+)/.exec(linha)?.[1];
    if (id) ids.push(id);
  }
}

if (ids.length !== codigos.length) {
  throw new Error(`${ids.length} partidas nas planilhas, mas ${codigos.length} códigos`);
}

const resultado = {};
ids.forEach((id, i) => {
  resultado[id] = codigos[i];
});
writeFileSync("dados/resultados.json", JSON.stringify(resultado) + "\n");
console.log(`${ids.length} partidas -> dados/resultados.json`);
