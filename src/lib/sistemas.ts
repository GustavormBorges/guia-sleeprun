/**
 * Sistema: o recorte de estudo entre a família e a variação (Siciliana › Alapin › Barmen).
 * As regras olham o nome original sem lances e não se sobrepõem: um nome casa com no máximo uma.
 * Vale a abertura de origem: transpor depois não muda o sistema nem conta a partida duas vezes.
 *
 * O id vai no endereço (`?sistema=alapin`) e só vale dentro da família: não mude um id publicado.
 * Família fora desta lista ainda não tem sistemas e continua só com variações.
 */

export type Sistema = { id: string; nome: string };

export const SISTEMAS: Record<string, Array<[RegExp, Sistema]>> = {
  siciliana: [
    // A Formação Alapin do Smith-Morra Recusado nasce de 2.d4: não é Alapin.
    [/^(?!.*Smith Morra).*Alapin/, { id: "alapin", nome: "Alapin (2.c3)" }],
    [/^Closed Sicilian/, { id: "fechada", nome: "Fechada (2.Cc3)" }],
    [/Bowdler/, { id: "bowdler", nome: "Bowdler (2.Bc4)" }],
    // O Chess.com dá este nome já no 2.d4, mesmo sem o gambito (3.c3).
    [/Smith Morra/, { id: "smith-morra", nome: "2.d4 (Smith-Morra)" }],
    [/Old Sicilian Variation/, { id: "antiga", nome: "2.Cf3 Cc6 sem d4 (Antiga)" }],
    [/Najdorf/, { id: "najdorf", nome: "Najdorf (5...a6)" }],
    [/Sveshnikov/, { id: "sveshnikov", nome: "Sveshnikov e Pelikan (5...e5)" }],
    // "Canal" é como o Chess.com chama a Moscou.
    [/Rossolimo|Canal/, { id: "rossolimo-moscou", nome: "Rossolimo e Moscou (3.Bb5)" }],
    [/Hyperaccelerated Dragon/, { id: "dragao-hiperacelerado", nome: "Dragão Hiperacelerado (2...g6)" }],
    [/French Variation|Marshall Counterattack/, { id: "siciliana-e6", nome: "Outras com 2...e6" }],
    [/McDonnell/, { id: "mcdonnell", nome: "McDonnell, ou Grand Prix (2.f4)" }],
    [/Accelerated Dragon/, { id: "dragao-acelerado", nome: "Dragão Acelerado (4...g6)" }],
    [/Open Dragon/, { id: "dragao", nome: "Dragão (5...g6)" }],
    [/Four Knights/, { id: "quatro-cavalos", nome: "Quatro Cavalos (2...e6 e 5...Cc6)" }],
    [/Taimanov|\bKan\b|Kveinis/, { id: "taimanov-kan", nome: "Taimanov e Kan (2...e6)" }],
    [/Chekhover|Anti Qxd4/, { id: "chekhover", nome: "Dxd4 (Chekhover)" }],
    [/Open Classical/, { id: "classica", nome: "Clássica e Richter-Rauzer (5...Cc6)" }],
    [/OKelly/, { id: "okelly", nome: "O'Kelly (2...a6)" }],
    [/Scheveningen/, { id: "scheveningen", nome: "Scheveningen (5...e6)" }],
  ],
  "caro-kann": [
    [/Defense Advance/, { id: "avanco", nome: "Avanço (3.e5)" }],
    [/Defense Exchange/, { id: "troca", nome: "Troca (3.exd5)" }],
    [/Classical|Main Line/, { id: "classica", nome: "Clássica e Linha Principal (3.Cc3)" }],
    [/Hillbilly/, { id: "hillbilly", nome: "Hillbilly (2.Bc4)" }],
    [/Panov/, { id: "panov", nome: "Panov (com c4)" }],
    [/Two Knights/, { id: "dois-cavalos", nome: "Dois Cavalos (2.Cc3 e 3.Cf3)" }],
  ],
  francesa: [
    [/^French Defense Advance/, { id: "avanco", nome: "Avanço (3.e5)" }],
    [/^French Defense Knight/, { id: "cavalo", nome: "2.Cf3 (Variação do Cavalo)" }],
    [/^French Defense Exchange/, { id: "troca", nome: "Troca (3.exd5)" }],
    [/Winawer/, { id: "winawer", nome: "Winawer (3.Cc3 Bb4)" }],
    [/^French Defense Kings Indian Attack/, { id: "ataque-indio", nome: "Ataque Índio do Rei (d3 e g3)" }],
    [/Classical/, { id: "classica", nome: "Clássica (3.Cc3 Cf6)" }],
    [/Rubinstein/, { id: "rubinstein", nome: "Rubinstein (3.Cc3 dxe4)" }],
    [/Tarrasch/, { id: "tarrasch", nome: "Tarrasch (3.Cd2)" }],
  ],
  "gambito-da-dama": [
    [/^Queens Gambit Accepted/, { id: "aceito", nome: "Aceito (2...dxc4)" }],
    [/^Slav Defense(?!.*Triangle)/, { id: "eslava", nome: "Eslava (2...c6)" }],
    [
      /^Queens Gambit Declined(?:$| (?:Modern|Harrwitz|Janowski|Catalan|Ragozin|Three Knights|Queens Knight))/,
      { id: "recusado-e6", nome: "Recusado com ...e6 (Ortodoxa, Ragozin e afins)" },
    ],
    [/^Queens Gambit Declined (?:Exchange|Charousek)/, { id: "troca", nome: "Recusado, Troca (4.cxd5)" }],
    [/Marshall/, { id: "marshall", nome: "Marshall (2...Cf6)" }],
    [/Albin|Baltic|^Queens Gambit Declined Chigorin/, { id: "defesas-raras", nome: "Chigorin, Albin e Báltica (...Cc6, ...e5, ...Bf5)" }],
    [/Semi Slav|Triangle/, { id: "semi-eslava", nome: "Semi-Eslava e Triângulo (...c6 e ...e6)" }],
    [/Tarrasch/, { id: "tarrasch", nome: "Tarrasch e Semi-Tarrasch (...e6 e ...c5)" }],
  ],
  flancos: [
    [
      /^English Opening (?:Reversed Sicilian|Kings English|Carls Bremen|Two Knights|Four Knights)/,
      { id: "inglesa-e5", nome: "Inglesa com ...e5 (Siciliana Invertida)" },
    ],
    [/^English Opening.*Symmetrical/, { id: "inglesa-simetrica", nome: "Inglesa Simétrica (...c5)" }],
    [
      /^English Opening (?:Anglo Indian(?! Scandinavian)|Mikenas|Nimzo English)/,
      { id: "inglesa-cf6", nome: "Inglesa com 1...Cf6 (Anglo-Índia)" },
    ],
    [/^English Opening Anglo (?:Indian )?Scandinavian/, { id: "inglesa-d5", nome: "Inglesa com 1...d5 (Anglo-Escandinava)" }],
    [
      /^English Opening(?:$| (?:Neo Catalan|Agincourt|Great Snake|Anglo Dutch))/,
      { id: "inglesa-outras", nome: "Outras Inglesas (...e6, ...f5, ...g6)" },
    ],
    [/^Reti Opening/, { id: "reti", nome: "Réti (1.Cf3)" }],
    [/^Birds Opening/, { id: "bird", nome: "Bird (1.f4)" }],
    [/^Nimzowitsch Larsen/, { id: "larsen", nome: "Nimzowitsch-Larsen (1.b3)" }],
    [/^Kings Fianchetto/, { id: "fianchetto-do-rei", nome: "Fianchetto do Rei (1.g3)" }],
    [/^Polish/, { id: "polonesa", nome: "Polonesa (1.b4)" }],
  ],
  "peao-da-dama": [
    // "Zukertort Chigorin" é 2.Cf3: a regra exige Chigorin logo depois de "Opening".
    [/^Queens Pawn Opening Chigorin|Veresov/, { id: "cavalo-c3", nome: "2.Cc3 contra ...d5 (Jobava e Veresov)" }],
    [
      /^Queens Pawn Opening (?:Tartakower|Horwitz|English|Mikenas|Keres)/,
      { id: "respostas-raras", nome: "Respostas raras a 1.d4 (...d6, ...e6, ...Cc6)" },
    ],
    [
      /^Colle|^Queens Pawn Opening (?:Krause|Zukertort|Symmetrical|Anti Torre)/,
      { id: "colle", nome: "2.Cf3 contra ...d5 (Colle e afins)" },
    ],
    [/^Trompowsky|^Torre|Torre Gossip|Levitsky/, { id: "bispo-g5", nome: "Bg5 (Trompowsky, Torre e Levitsky)" }],
    [/^Van t Kruijs/, { id: "van-t-kruijs", nome: "Van't Kruijs (1.e3)" }],
    [/^Nimzowitsch Defense/, { id: "nimzowitsch", nome: "Defesa Nimzowitsch (...Cc6 contra e4)" }],
    [/^Owens|St George/, { id: "owen", nome: "Owen e St. George (...b6 ou ...b5 contra e4)" }],
    [/^Englund/, { id: "englund", nome: "Gambito Englund (1...e5)" }],
    [/Blackmar/, { id: "blackmar", nome: "Blackmar-Diemer (e4 contra ...d5)" }],
  ],
  escocesa: [
    // Nome criado em REFINAMENTOS (aberturas.ts), a partir dos lances da planilha.
    [/^Scotch Game with Nxd4/, { id: "captura-em-d4", nome: "Captura em d4 (4...Cxd4 5.Dxd4)" }],
    [/Classical/, { id: "classica", nome: "Clássica (...Bc5)" }],
    [/Gambit/, { id: "gambito", nome: "Gambito Escocês e Göring (4.Bc4 ou c3)" }],
    [/Steinitz/, { id: "steinitz", nome: "Steinitz (4...Dh4)" }],
    [/Mieses/, { id: "mieses", nome: "Mieses (4...Cf6 5.Cxc6)" }],
  ],
  "india-do-rei": [
    [
      /^Kings Indian Defense(?:$| (?:Normal|Samisch))/,
      { id: "india-do-rei", nome: "Índia do Rei, demais linhas (c4 e ...g6)" },
    ],
    [/^Indian Game with Bf4/, { id: "indio-bf4", nome: "Londres por ordem índia (2.Bf4)" }],
    [
      /^Indian Game (?:Knights Variation|East Indian Colle|Yusupov)/,
      { id: "indio-cf3", nome: "Jogo Índio com Cf3 (sem c4 no começo)" },
    ],
    [/^Kings Indian Defense (?:Orthodox|Gligoric)/, { id: "india-classica", nome: "Índia do Rei Clássica (Cf3 e Be2)" }],
    [/^Kings Indian Defense Fianchetto/, { id: "india-fianchetto", nome: "Índia do Rei com Fianchetto (g3)" }],
    [
      /^Indian Game (?:East Indian Defense|East Indian Seirawan|East Indian Anti Nimzo|Spielmann|Black Knights)/,
      { id: "indio-c4", nome: "Jogo Índio com 2.c4, linhas raras" },
    ],
    [/^Old Indian/, { id: "india-antiga", nome: "Índia Antiga (...d6, sem ...g6)" }],
  ],
};

/** Nomes que não dizem o sistema. O que sobra sem sistema e não está aqui é linha rara. */
const GENERICOS =
  /^(?:Caro Kann Defense|Sicilian Defense(?: Open| Open Variation| Normal Line| Open Franco Sicilian Variation)?|French Defense(?: Normal Variation)?|Queens Gambit|Queens Pawn Opening|Scotch Game|Indian Game)$/;

export function sistemaDaAbertura(familia: string, nomeSemLances: string): Sistema | undefined {
  return SISTEMAS[familia]?.find(([regra]) => regra.test(nomeSemLances))?.[1];
}

export const nomeGenerico = (nomeSemLances: string) => GENERICOS.test(nomeSemLances);
