// Service worker do Guia SleepReRun: deixa o site instalável e usável sem internet.
//
// - Arquivos de /_next/static/ (com hash no nome, nunca mudam): cache primeiro.
// - Motor de xadrez (/motor/, com a versão na pasta): cache primeiro, num cache só dele.
// - Páginas: rede primeiro; sem rede, usa a cópia guardada.
// - Demais arquivos do próprio site (ícones, sons): usa a cópia e atualiza em segundo plano.
// - Vídeos e miniaturas do YouTube não passam por aqui (outro domínio).
//
// Ao instalar, guarda as páginas principais e os arquivos que elas usam, para a primeira
// visita offline já funcionar. As outras páginas ficam guardadas conforme a pessoa as abre.

const VERSAO = "v28";
const CACHE_ESTATICO = `guia-estatico-${VERSAO}`;
const CACHE_PAGINAS = `guia-paginas-${VERSAO}`;
const CACHE_ARQUIVOS = `guia-arquivos-${VERSAO}`;
/** O motor de xadrez: só entra quando a pessoa pede a análise, e não é baixado de novo quando a VERSAO sobe. */
const CACHE_MOTOR = "guia-motor-stockfish-19.0.2";
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, "");
const PAGINAS_PRINCIPAIS = [
  "/",
  "/busca/",
  "/aberturas/",
  "/conceitos/",
  "/creditos/",
  "/minhas-partidas/",
  "/progresso/",
  "/revisao/",
  "/temporada/",
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/temporada/${n}/`),
];
/** Dados que as páginas buscam no navegador: guardados na instalação e sempre buscados na rede primeiro. */
const DADOS = ["/videos.json", "/busca.json"];

const RECURSOS_NO_HTML = /["'(](\/[^"'()\s\\]*_next\/static\/[^"'()\s\\]+)/g;
const RECURSOS_NO_CSS = /url\(["']?(\/[^"')\s]*_next\/static\/[^"')\s]+)/g;

function achar(texto, regra) {
  return [...texto.matchAll(regra)].map((m) => m[1]);
}

async function guardarEstatico(cache, url) {
  if (await cache.match(url)) return;
  try {
    await cache.add(url);
  } catch {
    // Um arquivo que falhou não impede o resto.
  }
}

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    (async () => {
      const paginas = await caches.open(CACHE_PAGINAS);
      const estaticos = await caches.open(CACHE_ESTATICO);
      const vistos = new Set();
      for (const caminho of PAGINAS_PRINCIPAIS) {
        try {
          const resposta = await fetch(BASE + caminho, { cache: "reload" });
          if (!resposta.ok) continue;
          const html = await resposta.clone().text();
          await paginas.put(BASE + caminho, resposta);
          for (const url of achar(html, RECURSOS_NO_HTML)) vistos.add(url);
        } catch {
          // Sem rede na instalação: o cache vai se formando conforme o uso.
        }
      }
      await Promise.all([...vistos].map((url) => guardarEstatico(estaticos, url)));
      const arquivos = await caches.open(CACHE_ARQUIVOS);
      await Promise.all(DADOS.map((caminho) => guardarEstatico(arquivos, BASE + caminho)));
      // Fontes e imagens citadas dentro dos arquivos de estilo.
      const extras = new Set();
      for (const url of vistos) {
        if (!url.endsWith(".css")) continue;
        const resposta = await estaticos.match(url);
        if (resposta) for (const u of achar(await resposta.text(), RECURSOS_NO_CSS)) extras.add(u);
      }
      await Promise.all([...extras].map((url) => guardarEstatico(estaticos, url)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (evento) => {
  const atuais = new Set([CACHE_ESTATICO, CACHE_PAGINAS, CACHE_ARQUIVOS, CACHE_MOTOR]);
  evento.waitUntil(
    (async () => {
      for (const nome of await caches.keys()) {
        if (nome.startsWith("guia-") && !atuais.has(nome)) await caches.delete(nome);
      }
      await self.clients.claim();
    })(),
  );
});

async function cachePrimeiro(requisicao, nomeDoCache) {
  const cache = await caches.open(nomeDoCache);
  const guardada = await cache.match(requisicao);
  if (guardada) return guardada;
  const resposta = await fetch(requisicao);
  // Aparelho sem espaço para guardar: a resposta segue mesmo assim.
  if (resposta.ok) await cache.put(requisicao, resposta.clone()).catch(() => {});
  return resposta;
}

async function redePrimeiro(requisicao, nomeDoCache = CACHE_PAGINAS, reserva = BASE + "/") {
  const cache = await caches.open(nomeDoCache);
  try {
    const resposta = await fetch(requisicao);
    if (resposta.ok) await cache.put(requisicao, resposta.clone());
    return resposta;
  } catch (erro) {
    // Os filtros ficam no endereço (?q=, ?sistema=), mas a página guardada é a mesma.
    const guardada =
      (await cache.match(requisicao)) ??
      (await cache.match(requisicao, { ignoreSearch: true })) ??
      (reserva ? await cache.match(reserva) : undefined);
    if (guardada) return guardada;
    throw erro;
  }
}

async function guardadaEAtualiza(requisicao) {
  const cache = await caches.open(CACHE_ARQUIVOS);
  const guardada = await cache.match(requisicao);
  const atualizando = fetch(requisicao)
    .then((resposta) => {
      if (resposta.ok) cache.put(requisicao, resposta.clone());
      return resposta;
    })
    .catch(() => undefined);
  return guardada ?? (await atualizando) ?? Response.error();
}

self.addEventListener("fetch", (evento) => {
  const requisicao = evento.request;
  if (requisicao.method !== "GET") return;
  const url = new URL(requisicao.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes("/_next/static/")) {
    evento.respondWith(cachePrimeiro(requisicao, CACHE_ESTATICO));
  } else if (url.pathname.startsWith(`${BASE}/motor/`)) {
    evento.respondWith(cachePrimeiro(requisicao, CACHE_MOTOR));
  } else if (requisicao.mode === "navigate") {
    evento.respondWith(redePrimeiro(requisicao));
  } else if (DADOS.some((caminho) => url.pathname === BASE + caminho)) {
    evento.respondWith(redePrimeiro(requisicao, CACHE_ARQUIVOS, null));
  } else {
    evento.respondWith(guardadaEAtualiza(requisicao));
  }
});
