/**
 * Conceitos que o Krikor ensina, por faixa de rating. Cada "regra de ouro" dos resumos é ligada
 * a um ou mais conceitos por palavras-chave (sem acento) no começo do texto, onde a regra diz o
 * assunto. É um agrupamento automático: serve para achar episódios, não para fazer prova.
 */

export type FaixaId = "400-800" | "800-1200" | "1200-1600" | "1600+";

export type Faixa = { id: FaixaId; nome: string; resumo: string; min: number };

export const FAIXAS: Faixa[] = [
  { id: "400-800", nome: "400 a 800", resumo: "Sobreviver: parar de entregar peças e dominar o básico.", min: 0 },
  { id: "800-1200", nome: "800 a 1200", resumo: "Táticas simples e princípios de abertura no automático.", min: 800 },
  { id: "1200-1600", nome: "1200 a 1600", resumo: "Planos, estrutura de peões e trocas com propósito.", min: 1200 },
  { id: "1600+", nome: "1600 ou mais", resumo: "Cálculo, profilaxia e detalhes de cada abertura.", min: 1600 },
];

/** Faixa de um rating (os limites são o início de cada faixa). */
export function faixaDoRating(rating: number): FaixaId {
  let atual = FAIXAS[0].id;
  for (const f of FAIXAS) if (rating >= f.min) atual = f.id;
  return atual;
}

/** Mediana, para o rating "do episódio" quando há mais de uma partida nele. */
export function mediana(valores: number[]): number | null {
  if (valores.length === 0) return null;
  const ordenados = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);
  return ordenados.length % 2 === 1 ? ordenados[meio] : (ordenados[meio - 1] + ordenados[meio]) / 2;
}

export type Conceito = {
  slug: string;
  nome: string;
  /** Uma frase para o cartão do conceito. */
  resumo: string;
  /**
   * Palavras-chave, em texto sem acento e minúsculo. Só valem do início de uma palavra ("roque" não acha "troque"); o fim é livre,
   * para pegar plural e flexão ("cravad" acha "cravadas"). Raiz que também começa outra palavra leva `\b` no fim ("mate", "material").
   */
  padrao: RegExp;
};

export const CONCEITOS: Conceito[] = [
  {
    slug: "seguranca-das-pecas",
    nome: "Segurança das peças",
    resumo: "Antes de cada lance, conferir se alguma peça ficou pendurada ou ameaçada.",
    padrao:
      /(anti)?pendurad|desprotegid|peca[s]? solta|sem protecao|checar? (as )?ameaca|ver (as )?ameaca|ameacas? do adversario|n?o que (ele|o adversario) (quer|ameaca)|blunder|entregar peca|piolho/,
  },
  {
    slug: "principios-da-abertura",
    nome: "Princípios da abertura",
    resumo: "Centro, desenvolvimento e não perder tempo nos primeiros lances.",
    padrao:
      /principios? (de|da) abertura|desenvolv(er|imento) (rapido|das pecas|completo|todas)|desenvolva (as )?pecas|pecas? (menores|leves)|ocupar o centro|controle (do )?centro|peoes? (no |ao )?centro|mexer a mesma peca|mesma peca duas|cavalos? (antes|primeiro)|dois peoes no centro/,
  },
  {
    slug: "roque-e-seguranca-do-rei",
    nome: "Roque e segurança do rei",
    resumo: "Quando rocar, onde o rei fica seguro e como atacar o rei adversário.",
    padrao:
      /roque|reis (expostos|seguros)|rei (exposto|preso|no centro|inseguro|seguro)|(in)?seguranca do rei|caminhar com o rei|casas? do rei|arzinho|luft|fianco do rei|ataque ao rei|enroque/,
  },
  {
    slug: "armadilhas",
    nome: "Armadilhas e ataques rápidos",
    resumo: "Mate do pastor, armadilhas de abertura e como se defender delas.",
    padrao: /mate do pastor|armadilha|cilada|fegatello|mate do louco|ataques? rapido|ataque relampago|dama cedo/,
  },
  {
    slug: "garfos",
    nome: "Garfos e ataques duplos",
    resumo: "Uma peça atacando duas ao mesmo tempo.",
    padrao: /garfo|ataques? duplo|forquilha|atacar duas/,
  },
  {
    slug: "cravadas",
    nome: "Cravadas e raio-X",
    resumo: "Peça que não pode se mexer porque protege outra mais valiosa.",
    padrao: /cravad|(des)?cravar|raios?.?x/,
  },
  {
    slug: "taticas-avancadas",
    nome: "Desvio, atração e lance intermediário",
    resumo: "Táticas mais finas: remover defensores, atrair o rei, lances intermediários.",
    padrao:
      /ataque descoberto|xeque descoberto|descoberto|desvios?\b|atracao|interferencia|lances? intermediario|zwischenzug|xeques? duplo|sobrecarga|remover? o defensor|remocao do defensor/,
  },
  {
    slug: "sacrificios",
    nome: "Sacrifícios e gambitos",
    resumo: "Quando vale entregar material para atacar.",
    padrao: /sacrific|(contra)?gambito|oferecer (a )?(peca|torre|dama|bispo|cavalo)/,
  },
  {
    slug: "mates",
    nome: "Padrões de mate",
    resumo: "Mates básicos, mate de corredor, afogamento e como evitá-los.",
    padrao: /mates?\b|afogamento|corredor|escadinha|escada/,
  },
  {
    slug: "estrutura-de-peoes",
    nome: "Estrutura de peões",
    resumo: "Peões dobrados, isolados, cadeias e quebras de peão.",
    padrao:
      /estruturas? de peo|peoes? (dobrad|isolad|atrasad|fraco)|peao (dobrad|isolad|atrasad|fraco)|ilhas? de peo|cadeias? de peo|quebr(a|ar) de peo|ruptura|maiorias? de peo|(peao|peoes) bloquead/,
  },
  {
    slug: "peoes-passados",
    nome: "Peões passados e promoção",
    resumo: "Como criar, apoiar e empurrar peões passados.",
    padrao: /peao passad|peoes passad|(sub)?promo(cao|ver)|coroar|coroacao|casa de promocao|setima fileira.{0,20}peao/,
  },
  {
    slug: "cavalos-e-casas-fracas",
    nome: "Cavalos, casas fracas e postos avançados",
    resumo: "Onde o cavalo brilha (e onde ele não deve ir).",
    padrao:
      /casas? fraca|postos? avancad|cavalo (no canto|na borda|na beira|forte|ativo|bem posicionado|em (e5|d5|c5|f5))|cavalo.{0,8}(canto|borda)|quinta fileira/,
  },
  {
    slug: "bispos",
    nome: "Bispos e par de bispos",
    resumo: "Bispo bom e ruim, diagonais, fianqueto e o par de bispos.",
    padrao:
      /par de bispos|bispo (bom|ruim|mau|bloqueado)|fianque|bispo.{0,20}diagonal|bispos? (de|da) (casas|cor)|bispo contra cavalo|bispo x cavalo/,
  },
  {
    slug: "torres-e-colunas",
    nome: "Torres e colunas abertas",
    resumo: "Colunas abertas, sétima fileira e torres conectadas.",
    padrao:
      /colunas? (aberta|semiaberta)|setima fileira|torres? (conectad|dobrad)|dobrar (as )?torres|conectar (as )?torres|torre.{0,12}coluna/,
  },
  {
    slug: "trocas-e-simplificacao",
    nome: "Trocas e simplificação",
    resumo: "Quando trocar peças, principalmente estando em vantagem.",
    padrao:
      /trocar? (as )?(pecas|damas|torres)|trocas? de (pecas|damas)|simplific|troque (as )?(pecas|damas)|vantagem material.{0,30}troc|quando (estiver|estou|esta) (ganhando|vencendo)|pecas? a mais/,
  },
  {
    slug: "iniciativa-e-tempo",
    nome: "Iniciativa e tempo",
    resumo: "Quem dita o ritmo da partida e como ganhar tempos.",
    padrao: /iniciativa|ganhar? tempo|ganho de tempo|perd(a|er|endo) tempo|tempo de desenvolvimento|lances de tempo/,
  },
  {
    slug: "profilaxia-e-planos",
    nome: "Profilaxia e planos",
    resumo: "Pensar no que o adversário quer e ter um plano claro.",
    padrao:
      /profilax|ter um plano|fazer um plano|planos? claro|plano de jogo|melhor(ar)? a pior peca|pior peca|reposicion|lances? de espera|jogue com plano/,
  },
  {
    slug: "dama",
    nome: "Uso da dama",
    resumo: "Quando (não) sair com a dama cedo e como lidar com a dama adversária.",
    padrao:
      /dama (cedo|precoce|ao ataque|exposta)|saida (precoce )?da dama|sair com a dama|dama\b.{0,15}(expulsar|perseguir|tempo)|cacar a dama|ganhar a dama/,
  },
  {
    slug: "finais",
    nome: "Finais",
    resumo: "Finais de peões, de torres e as técnicas para converter.",
    padrao:
      /finais (de|com|complexos|em|e)\b|em finais|nos finais|final (de|com)\b|oposicao|rei e peao|regra do quadrado|tecnica de final|converter .{0,15}final|rei ativo no final/,
  },
  {
    slug: "calculo",
    nome: "Cálculo e processo de pensamento",
    resumo: "Como calcular, em que ordem olhar os lances e como não pular etapas.",
    padrao:
      /(re)?calcul|lances? candidat|ordem de prioridade|xeques?,? capturas|xeques depois|procedimento padrao|rotina de|checklist|visualiz/,
  },
  {
    slug: "relogio",
    nome: "Relógio e gestão de tempo",
    resumo: "Gastar tempo onde importa e jogar com pouco tempo.",
    padrao:
      /relogio|gestao de tempo|gerenci(ar|amento) (de )?tempo|pouco tempo|time ?trouble|tempo de reflexao|bullet|blitz/,
  },
  {
    slug: "mentalidade-e-estudo",
    nome: "Mentalidade e hábitos de estudo",
    resumo: "Disciplina, paciência, como treinar e lidar com derrotas.",
    padrao:
      /mentalidade|psicolog|paciencia|ansiedade|confianca|nervos|disciplina|habito|humildade|treino|treinar|estudar|estudo|tilt|calma|frustr|consistencia|evoluc(ao|ir)|ordem de evolucao/,
  },
  {
    slug: "defesa-e-contrajogo",
    nome: "Defesa e contrajogo",
    resumo: "Como se defender, neutralizar ataques e contra-atacar.",
    padrao:
      /contrajogo|contra-?ataque|se defender|defender(-se)?|resistir|neutraliz|defesa ativa|defesa passiva|segurar a posicao|posicao dificil|pior posicao|posicao perdida/,
  },
];

/** Só o começo da regra diz o assunto; palavras mais adiante costumam ser citações de passagem. */
const TRECHO_QUE_VALE = 150;

/** Texto sem acento e em minúsculas, mantendo a pontuação (as palavras-chave usam hífen e vírgula). */
export function semAcentos(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/** Bordões e frases-gatilho não são lições: ficam de fora. */
export function ehBordao(texto: string): boolean {
  return /^(bordoes?|bordao|frases?-?gatilho)\b/.test(semAcentos(texto));
}

export type Achado = { slug: string; /** Onde, no começo do texto, a palavra-chave aparece; menor = mais central. */ posicao: number };

/** O começo da regra, sem partir a última palavra: cortada, "material" viraria "mate". */
function comecoDaRegra(texto: string): string {
  const limpo = semAcentos(texto);
  const resto = /\w/.test(limpo[TRECHO_QUE_VALE - 1] ?? "") ? /^\w*/.exec(limpo.slice(TRECHO_QUE_VALE))![0] : "";
  return limpo.slice(0, TRECHO_QUE_VALE) + resto;
}

const PADROES = CONCEITOS.map((c) => ({ slug: c.slug, padrao: new RegExp(`\\b(?:${c.padrao.source})`) }));

/** Conceitos de uma regra, com a posição da primeira palavra-chave de cada um. */
export function conceitosDaRegra(texto: string): Achado[] {
  const trecho = comecoDaRegra(texto);
  return PADROES.flatMap(({ slug, padrao }) => {
    const m = padrao.exec(trecho);
    return m ? [{ slug, posicao: m.index }] : [];
  });
}

export function acharConceito(slug: string): Conceito | undefined {
  return CONCEITOS.find((c) => c.slug === slug);
}
