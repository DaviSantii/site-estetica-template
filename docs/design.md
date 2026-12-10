# Design

## Direção

Clínica de remoção a laser, com a profissional como marca. Direção editorial e clara: fundo creme quente, luz de janela, um único objeto por cena e muito espaço vazio. A tinta preta que se desfaz em pontos dourados representa o laser fragmentando o pigmento. O disco de vidro que embaça representa o resfriamento por ar frio.

Voz: a página fala da profissional em terceira pessoa; só o Sobre é em primeira pessoa, porque é ela se apresentando. Tom calmo e confiável, frases curtas, sem promessa de resultado.

## Paleta (tirada dos vídeos)

| Token | Hex | Uso | Contraste com --bg |
|---|---|---|---|
| --bg | #EFE7D9 | fundo, igual ao fundo do vídeo | |
| --surface | #E6DBC8 | fundo das fotos e vídeos enquanto carregam | |
| --fg | #1F1A13 | texto e botões | 14,1:1 |
| --muted | #5E4F3B | texto de apoio | 6,4:1 |
| --accent | #7A5C2E | rótulos e links | 5,0:1 |
| --gold | #A88B5E | só detalhe (números, filetes) | 2,6:1, nunca em texto corrido |
| --line | #D6C6AC | divisórias | |
| --cream | #F4EEE3 | texto sobre --fg | 15:1 |

## Tipografia

Instrument Serif para títulos e frases do vídeo, Figtree (400, 500, 600 e 700) para o corpo. Os títulos das provas da abertura usam Figtree em negrito, porque a Instrument Serif só tem peso normal. Pela tabela de nichos, clínica estética fica com esse par. Grão de filme por cima da página com opacidade 0,05.

## Frases das sequências

Topo (tinta), progresso de 0 a 1 sobre 6,5 s:

| Intervalo | Momento do vídeo | Frase |
|---|---|---|
| 0 a 0,24 | gota parada | Toda tinta tem um fim. (com o rótulo "Como funciona") |
| 0,30 a 0,52 | gota estoura | O laser quebra o pigmento em partículas mínimas. |
| 0,58 a 0,78 | nuvem com pontos dourados | O corpo leva embora, no tempo da sua pele. |
| 0,84 em diante | tinta se desfazendo | Recomeçar com segurança. (sem botão: a abertura logo antes já tem o de agendar) |

Resfriamento, de 0 a 1 sobre 7,85 s, com o texto no alto à esquerda porque o vapor passa baixo pela esquerda entre 4,5 e 6,5 s:

| Intervalo | Frase |
|---|---|
| 0 a 0,42 | Ar frio. Não gelo. |
| 0,52 em diante | Um jato de ar extremamente frio resfria a pele durante cada disparo. |

## Ordem das seções

1. Abertura com a profissional: nome dela em letra gigante, foto recortada à direita sobre um arco areia que sai da borda da tela, a frase sobre ensinar e atender, o botão de agendar e quatro provas. No computador o nome é menor do que poderia ser para os feitos dela aparecerem em duas colunas e letra grande. Cabe numa tela só. No celular a foto fica à direita do nome e o creme sobe por cima dela para o texto ficar legível.
2. Topo com a sequência da tinta, em paradas por frase (desktop) ou botão Próximo e deslize do dedo (celular), com barra de progresso.
3. Sobre: "Prazer, sou a Lara.", com a foto dela em arco, a foto menor do espaço sobreposta e um texto curto em primeira pessoa.
4. Resultados: quatro antes e depois, link para as avaliações do Google e o aviso de que cada pele reage de um jeito. Fica logo depois do Sobre porque é a prova mais forte da página.
5. Credenciais em faixa escura: 5 tecnologias por sessão, até 50% menos tempo na maca e registro na Anvisa. Os feitos que já estão na abertura não se repetem aqui.
6. Vídeos: quatro cartões verticais com a capa do vídeo; o clique abre o player num diálogo. No celular os cartões deslizam na horizontal.
7. Manifesto revelado palavra por palavra.
8. Tratamentos: remoção de tatuagem, remoção de micropigmentação, protocolos faciais, Peeling de Hollywood. Duas colunas no celular.
9. Sessão completa: avaliação, laser, resfriamento, LEDterapia e fotobiomodulação.
10. Sequência do resfriamento, com duas frases.
11. Experiência com a foto do café.
12. Mentoria (no exemplo, Método Pele Nova), em fundo escuro e título gigante para ter destaque: chamada, botão para o WhatsApp com mensagem sobre as turmas, dois vídeos do canal dela, os quatro itens que a aluna leva e a fala de uma aluna.
13. Dúvidas frequentes (details/summary, sem JavaScript), só com o que a clínica afirma.
14. CTA final com o quadro final da tinta ao fundo.
15. Rodapé com o monograma, endereço, horário e contato.

Cabeçalho em pílula flutuante com o monograma da profissional, o nome, o menu (Sobre, Tratamentos, Resfriamento, Experiência, Mentoria, Dúvidas) e o botão escuro de agendar; ganha fundo depois do topo. Abaixo de 1100 px a pílula continua a mesma, numa linha só: o nome fica parado à esquerda e as seções, com o botão de agendar no fim, deslizam para o lado; a seção que está na tela fica com o texto escuro e desliza até o meio do espaço. O WhatsApp fica numa bolinha flutuante em todas as larguras e em todo o site, com borda clara para aparecer na faixa escura; no topo do celular o botão Próximo encolhe para dar lugar a ela.

## Imagens

| Arquivo | O que é | Onde |
|---|---|---|
| img/tinta, frasco, petalas e prisma.webp | imagens de apoio na mesma luz dos vídeos | cartões de tratamentos |
| img/cta.webp | quadro final da tinta | fundo do CTA final |
| img/profissional-abertura.webp | ilustração com fundo transparente, 741 x 1470 | Abertura |
| img/profissional.webp | ilustração marcando o lugar da foto | Sobre |
| img/clinica.webp e ambiente.webp | imagens de apoio marcando o lugar das fotos da clínica | Sobre e Experiência |
| img/resultado-01 a 04.webp | desenhos de antes e depois, ilustrativos | Resultados |
| img/videos/video-01 a 06.webp | capas ilustrativas em 9:16 | Vídeos e Mentoria |
| img/monograma.png e monograma-claro.png | iniciais da profissional | cabeçalho e rodapé |
