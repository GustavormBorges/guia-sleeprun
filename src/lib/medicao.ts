// Medição de uso sem cookie e sem script de fora: uma requisição ao GoatCounter com o nome da página ou da ação.
// O código da conta vem da variável GOATCOUNTER do GitHub (ver docs/medicao.md). Sem ela, nada é enviado.

const CODIGO = process.env.NEXT_PUBLIC_GOATCOUNTER ?? "";

export const medicaoLigada = /^[a-z0-9-]+$/i.test(CODIGO);

/** Quem pede para não ser rastreado (e o robô de teste) fica de fora. */
function podeMedir() {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return n.doNotTrack !== "1" && !n.globalPrivacyControl && !n.webdriver;
}

/** Conta uma página aberta (caminho com `/`) ou uma ação. Nunca leva filtros nem buscas. */
export function medir(caminho: string) {
  if (!medicaoLigada || !podeMedir()) return;
  const acao = caminho.startsWith("/") ? "" : "&e=true";
  // sendBeacon não segura a página e sobrevive a fechar a aba; `rnd` evita a resposta guardada.
  navigator.sendBeacon(`https://${CODIGO}.goatcounter.com/count?p=${encodeURIComponent(caminho)}${acao}&rnd=${Date.now()}`);
}
