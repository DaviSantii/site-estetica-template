# Arquitetura

## Stack

Vite e TypeScript sem framework, GSAP com ScrollTrigger, Lenis para rolagem suave, Vitest para as funções puras e Playwright para os testes no navegador. Site estático, sem backend. O contato é todo pelo WhatsApp (`wa.me/5500000000000` com mensagem pronta).

## Módulos

| Arquivo | Papel |
|---|---|
| src/main.ts | inicia Lenis, as duas sequências, a trava por frase do topo, o botão do celular, o cabeçalho e as animações |
| src/passos.ts | paradas do topo e cálculo da próxima parada |
| src/videos.ts | abre os vídeos do YouTube num diálogo, só no clique |
| src/sequence.ts | canvas, ordem de carregamento e desenho dos quadros; funções puras testadas |
| src/beats.ts | opacidade e deslocamento das frases conforme o progresso da rolagem |
| src/reveal.ts | manifesto palavra por palavra, entrada dos cartões e dos passos |
| src/contato.ts | links do WhatsApp |
| src/styles.css | tokens e layout |

## Sequências: quadros em vez de vídeo

Cada vídeo virou 150 quadros WebP, desenhados num canvas conforme a rolagem. A raspagem para trás com `video.currentTime` falha em alguns navegadores, e os dois vídeos são curtos, então quadros compensam.

| Sequência | Origem | Trecho | Desktop (1920 px, q74) | Celular (4:5, 860 px, q70) |
|---|---|---|---|---|
| tinta (topo) | video-topo.mp4 | 0 a 6,5 s | 4,4 MB | 3,5 MB |
| frio (meio) | video-meio.mp4 | inteiro, 7,85 s | 3,0 MB | 2,3 MB |

O topo para em 6,5 s porque depois disso a nuvem de tinta encolhe de volta.

No celular o recorte é 4:5, e não 9:16: o quadro ocupa os 62% de baixo da tela e o texto fica em cima, sobre o creme, que é a mesma cor do fundo do vídeo. Assim o texto nunca cobre a tinta nem o disco. Foco do recorte: 0,95 na tinta e 0,86 no frio (fração do deslocamento possível na largura).

Carregamento: primeiro e último quadro, depois passos de 16, 8, 4, 2 e 1, com 6 downloads ao mesmo tempo. Enquanto falta um quadro, o canvas mostra o vizinho carregado mais próximo. A sequência do resfriamento só começa a baixar quando a do topo termina. O pôster (primeiro quadro) aparece por baixo do canvas até o primeiro quadro chegar.

Pôsteres em `public/img/`: `poster.webp` e `poster-mobile.webp` (quadro 0001 da tinta), `frio-poster.webp` e `frio-poster-mobile.webp` (quadro 0001 do frio). A prévia do link compartilhado é `public/og.jpg` (1200x630), com o nome e a foto da abertura.

## Memória dos quadros

Todos os quadros são baixados, mas ficam guardados compactados (webp, cerca de 25 KB cada). Só os que estão perto da posição atual ficam descompactados: no máximo 16 por sequência no celular e 24 no desktop, e os mais distantes são liberados com `ImageBitmap.close()`. A cada desenho, o quadro atual e os três seguintes na direção da rolagem são descompactados. Enquanto um quadro não fica pronto, aparece o vizinho pronto mais próximo.

O motivo: um quadro do celular (860x1076) ocupa 3,5 MB descompactado, e um do desktop (1920x1080) ocupa 7,9 MB. Com as 150 imagens das duas sequências descompactadas, o celular passava de 1 GB e o Chrome do iPhone fechava a aba com a tela "Não é possível abrir essa página". Hoje o teto é de uns 110 MB no celular e 380 MB no desktop, somando as duas sequências.

## Topo em paradas

Desktop: cada gesto da roda do mouse ou do trackpad dentro do topo leva até a próxima frase inteira, numa animação de 0,8 s com a rolagem travada. Um gesto novo feito durante a animação fica guardado e leva à frase seguinte assim que ela termina, então quem gira a roda sem parar sai do topo em uns 2,5 s. Gesto novo é um pulso da roda do mouse ou um trackpad que volta a ganhar força; a inércia do trackpad, que vem perdendo força, não conta (`ehNovoGesto` em src/passos.ts), por isso um único gesto não pula duas frases. As paradas ficam em 0, 0,41, 0,68 e 1 do progresso. O callback `virtualScroll` do Lenis só intercepta a roda enquanto a página está dentro do topo; depois da última frase a rolagem volta ao normal. Se a página parar entre duas frases por outro meio (barra de rolagem, teclado), ela completa até a frase mais próxima.

Celular: o topo ocupa uma tela só (`--altura-tela`, a menor entre `innerHeight`, `visualViewport` e a altura do documento, porque no Chrome do iPhone a barra de baixo cobre parte de 100svh). Essa medida é refeita quando a área visível muda, quando a página reaparece e nos primeiros segundos, porque ao digitar o endereço no iPhone a página pode abrir com o teclado ainda na tela ou antes de aparecer, e a primeira medida sai errada. Ela só vale com a página no início, para a barra do navegador recolhendo durante a rolagem não mexer no topo. O botão "Próximo" com contador passa as frases animando a sequência; na última vira "Conhecer a clínica" e desce para o Sobre. Deslizar o dedo no topo também passa as frases: o vídeo acompanha o dedo e, ao soltar, completa até a frase seguinte se o arraste passou de 12% da tela ou foi rápido (`arrasteConclui` em src/passos.ts); senão volta. Deslizar para baixo volta uma frase. Depois da última frase, ou com a página já fora do topo, o dedo rola a página normalmente. O site assume o gesto a partir de 2 px de movimento, antes de o navegador decidir rolar a página, porque depois disso o iPhone não deixa mais cancelar a rolagem.

A sequência do resfriamento não trava: acompanha a rolagem livre nos dois tamanhos.

## Abertura

A abertura (`#inicio`) ocupa uma tela e vem antes do vídeo (`#topo`), então o vídeo não começa mais na rolagem zero: as posições partem de `hero.offsetTop`. No desktop ela é mais uma parada da roda (`proximaAltura` em src/main.ts). No celular, deslizar para cima leva direto ao vídeo e, na primeira frase, deslizar para baixo volta; se a página parar entre as duas telas, encaixa na mais próxima. O gesto que passa as frases só vale com o vídeo encaixado na tela. A animação de entrada é só CSS e não roda com movimento reduzido.

## Cabeçalho e menu

A pílula ganha fundo quando o fim do vídeo passa de 60% da tela, e nessa hora o botão Próximo some para não aparecer por trás dela; o fim desse gatilho passa do fim da página, porque com `end: "max"` ela perdia o fundo na última posição da rolagem. Cada item do menu tem um ScrollTrigger na sua seção (do topo dela a 45% da tela até o fim dela a 45%) que marca o item com `is-ativo`. Abaixo de 1100 px o nome fica parado e só o `.topbar__trilho`, com o menu e o botão de agendar, desliza; ele rola para deixar o item marcado no meio. No computador o trilho usa `display: contents` e não muda o layout. Os links internos descem com o Lenis descontando a altura da pílula mais 24 px.

As imagens com `loading="lazy"` precisam de largura definida na moldura. Na primeira versão a foto da Experiência não tinha, ganhava tamanho só ao carregar e empurrava a página 427 px no meio da rolagem, o que fazia o menu parar antes da seção. Há um teste que confere que a Experiência não muda de altura quando as fotos carregam.

## Vídeos

Os seis vídeos (quatro na seção Vídeos e dois na Mentoria) abrem do canal da profissional no YouTube (no modelo, os botões vêm com `data-video` vazio e o player mostra um aviso). A página mostra só miniaturas próprias (public/img/videos, em 9:16) e só cria o iframe quando a pessoa clica, dentro de um `<dialog>`. O player vem de youtube-nocookie.com. Assim nenhum script do YouTube pesa no carregamento da página.

## Movimento reduzido

Com `prefers-reduced-motion`, não há Lenis, trava nem botão: cada seção mostra o pôster parado e todas as frases empilhadas, e o manifesto aparece inteiro.

## Publicação e cache

Demonstração com `noindex` e `robots.txt` bloqueando buscadores até o domínio definitivo. Cloudflare Workers com arquivos estáticos, sem código de servidor: `wrangler.jsonc` aponta `assets.directory` para `dist`. Worker `site-estetica-template`, publicado com `npm run deploy` em https://site-estetica-template.davi-santiago-6-68d.workers.dev. A Cloudflare juntou o Pages ao Workers, e o `wrangler pages project create` hoje já converte o projeto para esse formato.


`public/_headers` define `Cache-Control: public, max-age=31536000, immutable` para `/frames/*` e `/img/*`. Ao trocar quadros, renomeie a pasta da sequência ou mude o `data-seq` para não servir quadros antigos do cache.

## Medições

Lighthouse não rodou nesta máquina (o Chrome não abriu pelo Lighthouse, erro "spawn UNKNOWN"). Medição feita no Playwright contra o build local, sem limitar a rede, 4 s depois do carregamento:

| Perfil | LCP | CLS | Transferido | Quadros |
|---|---|---|---|---|
| iPhone 13 | 0,58 s | 0 | 3,1 MB | 3,0 MB |
| Desktop 1440x900 | 0,56 s | 0,002 | 3,6 MB | 3,5 MB |

Esses números são de rede local e não representam 4G. Rodar o Lighthouse ou o PageSpeed Insights depois de publicar.
