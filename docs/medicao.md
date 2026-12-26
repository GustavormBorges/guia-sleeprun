# Medição de uso

O código está pronto e **desligado**. Sem a conta do dono, o site não envia nada.

## Ligar (uns 5 minutos, só o dono pode)

1. Crie uma conta grátis em <https://www.goatcounter.com/signup>. O **código** é o começo do endereço que você escolher:
   em `guiasleeprerun.goatcounter.com`, o código é `guiasleeprerun`.
2. No GitHub, abra o repositório, **Settings → Secrets and variables → Actions → aba Variables → New repository variable**.
   Nome: `GOATCOUNTER`. Valor: só o código. Não é senha: ele aparece no site publicado.
3. Em **Actions → Publicar no GitHub Pages → Run workflow**, publique de novo.
4. Confira: `/creditos/#medicao` deixa de dizer "Hoje, nada", e a sua visita aparece no painel em segundos.

No painel, em **Settings → Data collection**, deixe desligada a coleta de visitas individuais ("Individual pageviews", já
vem assim). O texto do site promete só totais. Se quiser coletar menos ainda, desligue também país e navegador.

Para desligar, apague a variável e publique de novo.

## O que cada pergunta usa

| Pergunta | Onde olhar no painel |
| --- | --- |
| Quantas visitas | O total por dia |
| Quais aberturas são mais abertas | As páginas `/aberturas/...` |
| Onde a pessoa para | `fim em /página/`: a página em que a visita terminou. Compare também `/aberturas/x/` com `video em /aberturas/x/`: a diferença é quem abriu a página e não abriu vídeo |
| A retomada é usada | `retomada: home`, `retomada: abertura` e `retomada: serie` (o "Continuar: T3 · Ep 43") |
| Minhas partidas é usada | A página `/minhas-partidas/` e `video em /minhas-partidas/`. Nunca o nome digitado, as partidas, o curso nem os erros |
| A revisão é usada | `revisao: marcou`, `revisao: ja revisei`, a página `/revisao/` e `video em /revisao/` |

O GoatCounter conta cada página ou ação uma vez por visita (até 8 horas).

## Limites

- `fim em` é uma amostra, não o total. No teste com o Chrome, fechar a aba contou em todas as vezes; digitar outro endereço
  na mesma aba, em nenhuma. O celular também pode fechar a aba sem avisar. Use para comparar páginas, não para somar.
- Quem bloqueia rastreadores ou pede "não me rastreie" fica de fora: o total real é um pouco maior.
- Abrir o vídeo com o botão do meio do mouse não conta como `video em`.

## No código

`src/lib/medicao.ts` envia uma requisição simples (`sendBeacon`), sem script de fora, sem filtros nem busca
no endereço e sem dizer de que site a pessoa veio. `src/components/Medicao.tsx` decide o que contar, pelos atributos `data-video`, `data-retomada`,
`data-motivo` e `data-revisei`. Se mudar o que é contado, mude junto o texto de `/creditos/#medicao`.
