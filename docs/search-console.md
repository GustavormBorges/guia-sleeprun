# Pôr o site no Google Search Console

Só o dono pode fazer, com a conta Google dele. Leva uns 10 minutos, mais a espera do Google.

O site já está pronto: `sitemap.xml` com todas as páginas públicas, e cada página com título, descrição e
endereço canônico próprios.

## 1. Criar a propriedade

1. Entre em <https://search.google.com/search-console> e escolha **Prefixo do URL** (não "Domínio": esse pede DNS, e
   `github.io` não é nosso).
2. Cole o endereço inteiro, com a barra no fim: `https://gustavormborges.github.io/guia-sleeprun/`

## 2. Provar que o site é seu

1. Escolha **Arquivo HTML** e baixe o arquivo (o nome é como `google1234abcd.html`).
2. Ponha o arquivo na pasta `public/` do projeto, sem mudar o nome nem o conteúdo.
3. Commit e push na `main`. Em uns 3 minutos ele abre em
   `https://gustavormborges.github.io/guia-sleeprun/google1234abcd.html`.
4. Volte ao Search Console e clique em **Verificar**. Não apague o arquivo depois: sem ele a verificação cai.

## 3. Enviar o sitemap

1. No menu, abra **Sitemaps**.
2. Em "Adicionar um novo sitemap", digite `sitemap.xml` e envie. O endereço completo é
   <https://gustavormborges.github.io/guia-sleeprun/sitemap.xml>.
3. "Não foi possível buscar" logo depois do envio é comum. Olhe de novo no dia seguinte.

## 4. Opcional: pedir as páginas principais

Em **Inspeção de URL**, cole a home, `/aberturas/` e uma ou duas aberturas, e clique em **Solicitar indexação**.
O resto o Google acha pelo sitemap, em dias ou semanas. Aparecer na busca não é garantido.

## Sobre o robots.txt

O Google só lê o `robots.txt` da raiz do endereço (`gustavormborges.github.io/robots.txt`), que não existe. Isso
quer dizer "pode ler tudo". O nosso fica em `/guia-sleeprun/robots.txt`: libera tudo e aponta o sitemap, mas o Google
não o usa. Por isso o passo 3 é o que conta.

## Fora do Google, de propósito

`/progresso/` (só mostra o que está no aparelho), `/aberturas/outras/` (uma partida só), e `/curva/` e
`/aberturas/gambitos-raros/` (endereços antigos, que só apontam para as páginas de hoje).
