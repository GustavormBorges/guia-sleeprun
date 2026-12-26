// Confere se os vídeos da planilha ainda abrem no YouTube. Uso: node scripts/conferir-links.mjs
// Só lê: imprime os que saíram do ar, com a temporada, e termina com código 1 se houver algum.
import { existsSync, readFileSync } from "node:fs";

const videos = new Map(); // id → temporadas
for (let t = 1; existsSync(new URL(`../dados/temporada_${t}.csv`, import.meta.url)); t++) {
  const csv = readFileSync(new URL(`../dados/temporada_${t}.csv`, import.meta.url), "utf-8");
  for (const [, id] of csv.matchAll(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|live\/|shorts\/))([\w-]{11})/g)) {
    videos.set(id, new Set([...(videos.get(id) ?? []), t]));
  }
}

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const fila = [...videos.keys()];
const fora = [];
const semResposta = [];

async function conferir(id) {
  const url = `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`;
  const status = await fetch(url, { signal: AbortSignal.timeout(20_000) }).then((r) => r.status, () => 0);
  // 401: existe, mas não deixa incorporar. 404 e 400: apagado; 403: privado.
  if (status === 200 || status === 401) return;
  const onde = `T${[...videos.get(id)].join(", T")} https://youtu.be/${id} (${status || "sem resposta"})`;
  ([400, 403, 404].includes(status) ? fora : semResposta).push(onde);
}

// Quatro por vez, com pausa, para não pesar no YouTube.
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let id = fila.shift(); id; id = fila.shift()) {
      await conferir(id);
      await espera(150);
    }
  }),
);

console.log(`${videos.size} vídeos conferidos. Fora do ar: ${fora.length}. Sem resposta clara: ${semResposta.length}.`);
for (const linha of [...fora, ...semResposta]) console.log(`- ${linha}`);
if (fora.length > 0) process.exitCode = 1;
