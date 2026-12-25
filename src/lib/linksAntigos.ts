/**
 * Links `?v=` publicados antes de a variação trocar de família. `gambitos-raros` foi dividida e só
 * tem uma página que aponta para as partes (`app/aberturas/gambitos-raros`).
 * "família antiga/variação" → família atual; o id da variação é o mesmo nas duas.
 * Não remova linhas: são endereços que alguém pode ter salvo. Se uma variação mudar de família ou
 * de nome outra vez, linksAntigos.test.ts acusa.
 */
export const VARIACOES_QUE_MUDARAM = new Map([
  ["alekhine/gambito-englund-recusado-variacao-krebs-invertida-alekhine-invertida", "peao-da-dama"],
  ["escandinava/abertura-inglesa-defesa-anglo-escandinava", "flancos"],
  ["escandinava/abertura-inglesa-variacao-da-troca-escandinava-anglo-india", "flancos"],
  ["escandinava/abertura-inglesa-variacao-malvinas-anglo-escandinava", "flancos"],
  ["escandinava/defesa-alekhine-variacao-escandinava", "alekhine"],
  ["escandinava/defesa-nimzowitsch-gambito-bogoljubov-berlim-escandinavo", "peao-da-dama"],
  ["flancos/abertura-do-peao-da-dama-defesa-inglesa", "peao-da-dama"],
  ["flancos/abertura-do-peao-da-dama-variacao-zukertort-chigorin", "peao-da-dama"],
  ["flancos/abertura-do-peao-da-dama-variacao-zukertort", "peao-da-dama"],
  ["flancos/ataque-torre-defesa-do-fianchetto", "peao-da-dama"],
  ["gambito-da-dama/abertura-reti-gambito-da-dama-convite", "flancos"],
  ["gambitos-raros/abertura-bird-gambito-batavo-holandes", "flancos"],
  ["gambitos-raros/abertura-bird-variacao-holandesa", "flancos"],
  ["gambitos-raros/abertura-bird-variacao-lasker-holandesa", "flancos"],
  ["gambitos-raros/abertura-inglesa-defesa-anglo-holandesa", "flancos"],
  ["gambitos-raros/abertura-reti-variacao-holandesa", "flancos"],
  ["grunfeld-benoni/abertura-inglesa-defesa-anglo-grunfeld-smyslov-anglo-india", "flancos"],
  ["grunfeld-benoni/abertura-inglesa-variacao-anti-benoni-simetrica", "flancos"],
  ["india-do-rei/abertura-inglesa-defesa-india-do-rei-anglo-india", "flancos"],
  ["italiana/abertura-inglesa-variacao-dos-dois-cavalos-simetrica", "flancos"],
  ["italiana/abertura-inglesa-variacao-dos-dois-cavalos", "flancos"],
  ["italiana/defesa-francesa-variacao-do-cavalo-variacao-dos-dois-cavalos", "francesa"],
  ["italiana/defesa-tarrasch-variacao-rubinstein-praga-dos-dois-cavalos", "gambito-da-dama"],
  ["nimzo-catala/abertura-inglesa-defesa-neo-catala-aceita", "flancos"],
  ["nimzo-catala/abertura-inglesa-defesa-neo-catala", "flancos"],
  ["peao-da-dama/abertura-do-peao-da-dama-contragambito-londres-steinitz-acelerado", "londres"],
  ["pirc-moderna/abertura-reti-convite-pirc", "flancos"],
  ["pirc-moderna/gambito-do-rei-aceito-defesa-moderna", "gambito-do-rei"],
  ["pirc-moderna/jogo-escoces-defesa-moderna-steinitz", "escocesa"],
  ["quatro-cavalos/abertura-inglesa-linha-tranquila-dos-quatro-cavalos", "flancos"],
  ["quatro-cavalos/abertura-inglesa-variacao-dos-quatro-cavalos-simetrica", "flancos"],
  ["siciliana/abertura-inglesa-defesa-troger-siciliana-invertida", "flancos"],
  ["siciliana/abertura-inglesa-siciliana-invertida-fechada", "flancos"],
  ["siciliana/abertura-inglesa-variacao-siciliana-invertida", "flancos"],
  ["siciliana/abertura-reti-convite-siciliano", "flancos"],
  ["francesa/ataque-indio-do-rei-variacao-francesa", "ataque-india-do-rei"],
  ["gambito-da-dama/abertura-do-peao-da-dama-abertura-anglo-eslava", "peao-da-dama"],
  ["gambitos-raros/abertura-do-peao-do-rei-contragambito-elefante-paulsen-do-cavalo-do-rei", "peao-do-rei"],
  ["gambitos-raros/abertura-do-peao-do-rei-gambito-elefante-do-cavalo-do-rei", "peao-do-rei"],
  ["gambitos-raros/abertura-do-peao-do-rei-gambito-letao-do-cavalo-do-rei-aceito", "peao-do-rei"],
  ["gambitos-raros/defesa-holandesa", "holandesa"],
  ["gambitos-raros/defesa-holandesa-variacao-alapin-variacao-anti-moderna", "holandesa"],
  ["gambitos-raros/defesa-holandesa-variacao-do-cavalo-da-dama", "holandesa"],
  ["gambitos-raros/defesa-holandesa-variacao-ozols-do-cavalo-da-dama", "holandesa"],
  ["gambitos-raros/defesa-holandesa-variacao-raphael", "holandesa"],
  ["gambitos-raros/defesa-holandesa-variacao-rubinstein-classica", "holandesa"],
  ["gambitos-raros/defesa-holandesa-variacao-stonewall-classica-variacao-moderna", "holandesa"],
  ["gambitos-raros/gambito-englund", "peao-da-dama"],
  ["gambitos-raros/gambito-englund-gambito-felbecker", "peao-da-dama"],
  ["gambitos-raros/gambito-englund-gambito-hartlaub-charlick", "peao-da-dama"],
  ["gambitos-raros/gambito-englund-gambito-soller", "peao-da-dama"],
  ["gambitos-raros/gambito-englund-gambito-zilbermints", "peao-da-dama"],
  ["gambitos-raros/gambito-englund-recusado-variacao-krebs-invertida-alekhine-invertida", "peao-da-dama"],
  ["nimzo-catala/abertura-do-peao-da-dama-variacao-pseudo-catala", "peao-da-dama"],
  ["nimzo-catala/jogo-indio-variacao-anti-nimzo-india-india-oriental", "india-do-rei"],
  ["peao-da-dama/gambito-benko-totalmente-aceito", "grunfeld-benoni"],
  ["viena/abertura-do-bispo-variacao-hibrida-vienense-berlim", "bispo"],
  ["viena/abertura-do-bispo-variacao-hromadka-hibrida-vienense-berlim", "bispo"],
]);

/**
 * Variações cujo nome foi dividido em dois, por família. O link antigo abre só a parte que manteve o nome:
 * a página avisa e oferece as duas juntas, que é o que ele mostrava (`?sistema=<conjunto.id>`).
 */
export const VARIACOES_DIVIDIDAS: Record<string, { variacao: string; separada: string; conjunto: { id: string; nome: string } }> = {
  escocesa: {
    variacao: "jogo-escoces",
    separada: "jogo-escoces-com-nxd4-qxd4",
    conjunto: { id: "jogo-escoces-completo", nome: "Jogo Escocês, com e sem a captura em d4" },
  },
  "india-do-rei": {
    variacao: "jogo-indio",
    separada: "jogo-indio-com-bf4",
    conjunto: { id: "jogo-indio-completo", nome: "Jogo Índio, com e sem 2.Bf4" },
  },
};

export const FAMILIA_DIVIDIDA = "gambitos-raros";

/** A família onde a variação está hoje, se o link for de antes da mudança. */
export const familiaAtualDaVariacao = (familia: string, variacao: string | null) =>
  VARIACOES_QUE_MUDARAM.get(`${familia}/${variacao}`);
