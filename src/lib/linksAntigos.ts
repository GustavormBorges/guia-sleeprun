/**
 * Links `?v=` publicados antes de a variação trocar de família (etapas 2 e 2b da classificação).
 * "família antiga/variação" → família atual; o id da variação é o mesmo nas duas.
 * Não remova linhas: são endereços que alguém pode ter salvo. Se uma variação mudar de família ou
 * de nome outra vez, linksAntigos.test.ts acusa.
 */
export const VARIACOES_QUE_MUDARAM = new Map([
  ["alekhine/gambito-englund-recusado-variacao-krebs-invertida-alekhine-invertida", "gambitos-raros"],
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
]);

/** A família onde a variação está hoje, se o link for de antes da mudança. */
export const familiaAtualDaVariacao = (familia: string, variacao: string | null) =>
  VARIACOES_QUE_MUDARAM.get(`${familia}/${variacao}`);
