// Sons do site: arquivos curtos gerados para ele (public/sons), com versões sintetizadas de reserva.
// Começa desligado; a escolha fica salva no navegador.

export type Som = "lance" | "captura" | "xeque" | "promocao" | "clique" | "cortina" | "ligar";

const CHAVE = "som-guia-sleeprun";
const VOLUME = 0.55;

let ligado = false;
let contexto: AudioContext | null = null;
let saida: GainNode | null = null;
let ruido: AudioBuffer | null = null;
/** Arquivos curtos gerados para o site (public/sons), decodificados uma vez. */
type Amostra = "lance" | "captura" | "xeque" | "promocao" | "clique" | "cortina";
const amostras: Partial<Record<Amostra, AudioBuffer>> = {};
const VOLUMES: Record<Amostra, number> = { lance: 0.8, captura: 1, xeque: 0.9, promocao: 1, clique: 0.55, cortina: 0.3 };
/** Clique = teclas de máquina de escrever; cortina = folha de jornal, baixinha (não cobre o clique). */
const ARQUIVOS: Record<Amostra, string> = {
  lance: "lance",
  captura: "captura",
  xeque: "xeque",
  promocao: "promocao",
  clique: "datilografia",
  cortina: "jornal",
};
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

async function carregarAmostras(ctx: AudioContext) {
  await Promise.all(
    (Object.keys(ARQUIVOS) as Amostra[]).map(async (nome) => {
      try {
        const resposta = await fetch(`${BASE}/sons/${ARQUIVOS[nome]}.wav`);
        amostras[nome] = await ctx.decodeAudioData(await resposta.arrayBuffer());
      } catch {
        // Sem o arquivo, fica o som sintetizado (madeira(), bip(), sopro()).
      }
    }),
  );
  // Teclas extras do clique: alternam em ciclo, para soar como alguém datilografando.
  const extras = await Promise.all(
    ["datilografia-2", "datilografia-3", "datilografia-4"].map(async (arquivo) => {
      try {
        const resposta = await fetch(`${BASE}/sons/${arquivo}.wav`);
        return await ctx.decodeAudioData(await resposta.arrayBuffer());
      } catch {
        return null;
      }
    }),
  );
  teclas = [amostras.clique, ...extras].filter((b): b is AudioBuffer => b != null);
}

/** As teclas de máquina de escrever do clique, tocadas uma depois da outra em ciclo. */
let teclas: AudioBuffer[] = [];
let proximaTecla = 0;

/** Toca uma amostra com uma variação mínima de afinação, para dois lances seguidos não soarem idênticos. */
function amostra(ctx: AudioContext, destino: AudioNode, buffer: AudioBuffer, volume: number) {
  const fonte = ctx.createBufferSource();
  fonte.buffer = buffer;
  fonte.playbackRate.value = 0.97 + Math.random() * 0.06;
  const g = ctx.createGain();
  g.gain.value = volume;
  fonte.connect(g).connect(destino);
  fonte.start();
}
const ouvintes = new Set<() => void>();
const ultimaVez = new Map<Som, number>();
/** Intervalo mínimo entre dois sons iguais (ms): evita "metralhadora" ao rolar rápido. */
const INTERVALO: Partial<Record<Som, number>> = { lance: 70, captura: 70, xeque: 70, promocao: 70, clique: 30 };

function avisar() {
  ouvintes.forEach((f) => f());
}

/** Lê a escolha salva (chamado uma vez no cliente). */
export function iniciarSom(): void {
  try {
    ligado = localStorage.getItem(CHAVE) === "1";
  } catch {
    ligado = false;
  }
  avisar();
}

export function somLigado(): boolean {
  return ligado;
}

export function aoMudarSom(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

function garantirContexto(): AudioContext | null {
  if (contexto) return contexto;
  const Classe = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Classe) return null;
  contexto = new Classe();
  saida = contexto.createGain();
  saida.gain.value = VOLUME;
  saida.connect(contexto.destination);
  // Um segundo de ruído branco, reaproveitado por todos os sons "de madeira" e pela cortina.
  ruido = contexto.createBuffer(1, contexto.sampleRate, contexto.sampleRate);
  const dados = ruido.getChannelData(0);
  for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
  void carregarAmostras(contexto);
  return contexto;
}

/** No primeiro gesto da visita (clique, toque, tecla): libera o áudio se o som já estava ligado. */
export function destravarSom(): void {
  if (!ligado) return;
  const ctx = garantirContexto();
  if (ctx?.state === "suspended") void ctx.resume();
}

/** Liga ou desliga. Tem de ser chamado num clique: o navegador só libera áudio depois de um gesto. */
export function definirSom(novo: boolean): void {
  ligado = novo;
  try {
    localStorage.setItem(CHAVE, novo ? "1" : "0");
  } catch {
    // Sem armazenamento (modo privado): vale só nesta visita.
  }
  if (novo) {
    const ctx = garantirContexto();
    void ctx?.resume();
    tocar("ligar");
  }
  avisar();
}

function envelope(ctx: AudioContext, inicio: number, pico: number, duracao: number): GainNode {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, inicio);
  g.gain.exponentialRampToValueAtTime(pico, inicio + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
  return g;
}

/** "Toc" de madeira: estalo de ruído filtrado + um corpo grave que cai rápido. */
function madeira(ctx: AudioContext, destino: AudioNode, forte: boolean) {
  const t = ctx.currentTime;
  const estalo = ctx.createBufferSource();
  estalo.buffer = ruido;
  const filtro = ctx.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.frequency.value = forte ? 1400 : 1900;
  filtro.Q.value = 3;
  estalo.connect(filtro).connect(envelope(ctx, t, forte ? 0.9 : 0.6, 0.05)).connect(destino);
  estalo.start(t, Math.random() * 0.5, 0.06);

  const corpo = ctx.createOscillator();
  corpo.type = "sine";
  corpo.frequency.setValueAtTime(forte ? 190 : 260, t);
  corpo.frequency.exponentialRampToValueAtTime(forte ? 90 : 140, t + 0.08);
  corpo.connect(envelope(ctx, t, forte ? 0.7 : 0.4, forte ? 0.14 : 0.09)).connect(destino);
  corpo.start(t);
  corpo.stop(t + 0.16);
  if (forte) {
    // Captura: um segundo toque logo depois, como a peça batendo e a outra saindo.
    const eco = ctx.createBufferSource();
    eco.buffer = ruido;
    const f2 = ctx.createBiquadFilter();
    f2.type = "bandpass";
    f2.frequency.value = 2600;
    f2.Q.value = 4;
    eco.connect(f2).connect(envelope(ctx, t + 0.045, 0.35, 0.04)).connect(destino);
    eco.start(t + 0.045, Math.random() * 0.5, 0.05);
  }
}

function bip(ctx: AudioContext, destino: AudioNode, freq: number, pico: number, duracao: number, atraso = 0) {
  const t = ctx.currentTime + atraso;
  const osc = ctx.createOscillator();
  osc.type = "square";
  osc.frequency.setValueAtTime(freq, t);
  const filtro = ctx.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.value = freq * 2.5;
  osc.connect(filtro).connect(envelope(ctx, t, pico, duracao)).connect(destino);
  osc.start(t);
  osc.stop(t + duracao + 0.02);
}

/** "Whoosh" da cortina: ruído com o filtro varrendo do grave ao agudo. */
function sopro(ctx: AudioContext, destino: AudioNode) {
  const t = ctx.currentTime;
  const fonte = ctx.createBufferSource();
  fonte.buffer = ruido;
  const filtro = ctx.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.Q.value = 1.2;
  filtro.frequency.setValueAtTime(300, t);
  filtro.frequency.exponentialRampToValueAtTime(3200, t + 0.42);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.28, t + 0.12);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  fonte.connect(filtro).connect(g).connect(destino);
  fonte.start(t, 0, 0.55);
}

/** Toca um som, se o som estiver ligado. Nunca lança erro. */
export function tocar(som: Som): void {
  if (!ligado || !contexto || !saida) return;
  if (contexto.state === "suspended") void contexto.resume();
  const agora = performance.now();
  const minimo = INTERVALO[som] ?? 0;
  if (agora - (ultimaVez.get(som) ?? -Infinity) < minimo) return;
  ultimaVez.set(som, agora);
  try {
    if (som === "lance" || som === "captura" || som === "xeque" || som === "promocao") {
      const buffer = amostras[som];
      if (buffer) amostra(contexto, saida, buffer, VOLUMES[som]);
      else madeira(contexto, saida, som !== "lance");
    }
    else if (som === "clique") {
      if (teclas.length > 0) {
        amostra(contexto, saida, teclas[proximaTecla % teclas.length], VOLUMES.clique);
        proximaTecla += 1;
      } else if (amostras.clique) amostra(contexto, saida, amostras.clique, VOLUMES.clique);
      else bip(contexto, saida, 1150, 0.12, 0.03);
    } else if (som === "cortina") {
      if (amostras.cortina) amostra(contexto, saida, amostras.cortina, VOLUMES.cortina);
      else sopro(contexto, saida);
    }
    else {
      bip(contexto, saida, 660, 0.15, 0.06);
      bip(contexto, saida, 990, 0.15, 0.08, 0.07);
    }
  } catch {
    // Áudio é enfeite: se algo falhar, o site segue normal.
  }
}
