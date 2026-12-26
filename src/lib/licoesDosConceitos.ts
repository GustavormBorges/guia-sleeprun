import type { ConceitoDoErro } from "./conceitoDoErro";

/** Uma lição do Krikor num episódio: temporada, episódio e o texto do resumo do Guia, igual ao de `dados/conteudo`. */
export type LicaoDoConceito = { t: number; e: number; texto: string };

type Assunto = Exclude<ConceitoDoErro["tatica"], "espeto"> | "mateSofrido";

// Escolhidas à mão, lendo o resumo: a ligação automática da página de Conceitos serve para navegar, mas erra demais para dizer
// "este episódio trata do seu erro". Só episódios de uma partida, com o minuto. Da partida de rating mais baixo para a mais alta.
const LICOES: Record<Assunto, LicaoDoConceito[]> = {
  pendurada: [
    { t: 2, e: 41, texto: "Hábito antipendurada: 'O adversário fez o lance, pensa: o que ele quer com esse lance? Tenta ver o raio de ação da peça. Se você faz isso toda vez, diminui muito a chance de entregar peça.'" },
    { t: 3, e: 50, texto: "Peça pendurada é peça sem defesa; quando uma peça está atacada mas defendida, ela não está pendurada." },
    { t: 4, e: 27, texto: "Fique sempre de olho em peças soltas (peças não defendidas), pois elas são a origem da maioria dos golpes táticos." },
    { t: 6, e: 89, texto: "'Peças desprotegidas / peça no ar': um dos principais temas táticos do xadrez, especialmente nessas faixas de rating — procure sempre ataques duplos quando o adversário deixar peças soltas." },
    { t: 1, e: 57, texto: "Peça solta é ouro para o adversário – sempre verificar se peças estão penduradas" },
  ],
  garfo: [
    { t: 5, e: 14, texto: "Sempre cheque a exposição das próprias peças antes de capturar material em uma combinação tática (evitar cair em um garfo de peão como ...f6 após Cxe5)." },
    { t: 3, e: 47, texto: "Treine o cálculo curto de 1 a 2 lances à frente para antecipar recursos táticos do oponente (como garfos de peão) e preveni-los com lances seguros." },
    { t: 4, e: 66, texto: "Sempre se pergunte o que o adversário quer com o lance dele, e treine o reconhecimento de padrões táticos (como garfos) tanto para atacar quanto para defender." },
    { t: 3, e: 110, texto: "Não deixe duas peças lado a lado diante de um peão adversário que pode avançar; treine a visualização para antecipar o garfo." },
    { t: 2, e: 169, texto: "Garfos de cavalo aparecem quando rei, dama, torre e bispo ficam em casas da mesma cor e ao alcance do cavalo, gerando duplos, triplos e até quádruplos." },
  ],
  cravada: [
    { t: 3, e: 19, texto: "Cravada relativa não é cravada absoluta: em geral você não deve mexer a peça cravada, mas legalmente você pode se o cálculo justificar." },
    { t: 3, e: 36, texto: "Na cravada absoluta (em cima do rei), a peça não pode sair correndo: não tenha ansiedade de capturar imediatamente; espere o adversário ameaçar sair da cravada e ganhe outros peões ou tempos antes." },
    { t: 2, e: 67, texto: "Atenção à cravada absoluta: uma peça cravada não defende nada — sempre verifique se o seu defensor de mate não está cravado antes de atacar." },
    { t: 6, e: 113, texto: "Fuja das cravadas: colocar peças alinhadas na mesma coluna de uma torre inimiga (como ...De7 atrás de ...Ce4) cria problemas táticos graves." },
    { t: 4, e: 189, texto: "Peça cravada não sai do lugar: antes de capturar uma peça cravada de forma absoluta, melhore outras peças (como o Rei) para ganhar tempos de graça." },
  ],
  descoberto: [
    { t: 4, e: 12, texto: "Desconfie sempre quando houver uma peça ou dama adversária alinhada com o seu rei (mesma fileira, coluna ou diagonal) — sinal de alerta para xeques descobertos e cravadas." },
    { t: 4, e: 27, texto: "Atenção aos ataques descobertos: às vezes a peça ou peão que se moveu não ameaça nada diretamente, mas abre o caminho para outra peça atacar." },
    { t: 6, e: 67, texto: "Domine os 3 níveis de cálculo de ameaças: (1) o que a peça que se moveu ameaça diretamente; (2) qual coluna, diagonal ou fileira ela liberou ao sair (ataque descoberto); (3) o que ela ameaça fazer no lance seguinte para usar um ataque ou xeque descoberto da peça atrás dela." },
    { t: 4, e: 111, texto: "Faça muitos exercícios táticos por tema (especialmente ataque descoberto) para desenvolver aquele desconforto instintivo antes de alinhar sua Dama ou peças com o seu Rei ou com peças adversárias." },
    { t: 3, e: 152, texto: "Sempre que a Dama adversária estiver alinhada na direção de uma peça sua (como um Bispo em fianqueto ou Torre), o raio-X deve acender o alerta para avaliar ataques descobertos." },
  ],
  corredor: [
    { t: 4, e: 15, texto: "Dar um 'arzinho' (casa de fuga) para o Rei no meio-jogo/final para não levar mate na última fileira." },
    { t: 6, e: 90, texto: "Sempre vale a pena 'dar o arzinho pro rei' (jogar h6/h5) em posições ganhas para evitar sustos e ameaças de mate na última fileira." },
    { t: 5, e: 105, texto: "Crie um 'arzinho' (como h6 ou h3) no roque antes de entrar em complicações para evitar levar golpes de sobrecarga e mate na última fileira." },
    { t: 3, e: 171, texto: "Dar \"arzinho\" para o rei antes de abrir a posição evita surpresas táticas e temas de mate na última fileira." },
    { t: 4, e: 243, texto: "Dar um arzinho para o rei (h6): abrir espaço para o rei evita surpresas táticas e temas de mate na oitava fileira quando as colunas começam a se abrir." },
  ],
  mate: [
    { t: 2, e: 14, texto: "Mesmo em posição completamente ganha, verifique sempre os mates forçados imediatos (como mate em 2) antes de fazer lances secundários que permitam a fuga do rei." },
    { t: 2, e: 50, texto: "No arremate, não faça firula: se houver mate em 2, execute o caminho mais curto e limpo em vez de buscar variantes mais longas." },
    { t: 2, e: 74, texto: "Corte primeiro as casas de fuga do Rei adversário antes de trazer as Torres para dar o xeque-mate mais rápido." },
    { t: 4, e: 92, texto: "Em ataques diretos ao rei: primeiro corte as rotas de fuga do rei adversário e só depois invada para dar xeque-mate; dar só xeques seguidos muitas vezes ajuda o rei a escapar." },
    { t: 2, e: 95, texto: "Antes de capturar material (mesmo havendo várias capturas possíveis), verificar se já existe xeque-mate forçado, como um mate de xeque duplo." },
  ],
  mateSofrido: [
    { t: 3, e: 54, texto: "\"Nunca é tarde para pendurar\": mesmo com várias peças a mais, se você levar xeque-mate você perde — mantenha atenção total à profilaxia (como ...g6 contra ataque na coluna g)." },
    { t: 3, e: 60, texto: "Fique de olho em tudo o tempo inteiro: antes de mover uma peça defensora, verifique desvios, descobertos e se não está deixando uma casa de mate desprotegida (como e3)." },
    { t: 2, e: 85, texto: "Em posições críticas sob ameaça de mate, mantenha o 'sangue frio' e procure lances profiláticos (como ...g5) que dêem uma 'casinha para o rei' e controlem as entradas do adversário." },
    { t: 4, e: 134, texto: "Sempre verifique lances intermediários, temas de mate na primeira fila e xeques descobertos antes de capturar material aparentemente grátis." },
    { t: 5, e: 114, texto: "\"A tática vence da estratégia sempre: você pode dominar a partida inteira, mas se levar mate em um, vale o mate em um.\"" },
  ],
};

/** As lições para um erro. O espeto é ensinado junto com a cravada: as peças alinhadas são o mesmo aviso. */
export function licoesDe({ tatica, sofreu }: ConceitoDoErro): LicaoDoConceito[] {
  if (tatica === "espeto") return LICOES.cravada;
  return LICOES[tatica === "mate" && sofreu ? "mateSofrido" : tatica];
}

export const TODAS_AS_LICOES = Object.values(LICOES).flat();
