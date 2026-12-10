# Como personalizar para uma nova cliente

Este é o modelo base: mesma estrutura do site entregue, com profissional, textos, contatos e imagens fictícios. Para uma cliente nova, copie o projeto e troque tudo da lista abaixo.

```bash
git clone https://github.com/DaviSantii/site-estetica-template.git nome-da-cliente
cd nome-da-cliente
npm ci
```

## O que é fictício e precisa ser trocado

| Onde | O que está no modelo | Trocar por |
|---|---|---|
| `index.html`, `<title>`, descrição e Open Graph | Lara Mendes, Rio de Janeiro | nome, serviço, cidade e bairro reais (é o que o Google lê primeiro) |
| `index.html`, JSON-LD | nome, telefone, endereço e horário de exemplo | dados reais, iguais aos do Perfil da Empresa no Google, com CEP |
| `index.html`, `canonical`, `og:url` e `og:image` | `exemplo.com.br` e o endereço de demonstração | domínio definitivo |
| `src/contato.ts` e links `data-wa` | 5500000000000 | WhatsApp com DDI e DDD |
| Abertura | nome, frase e quatro provas de exemplo; `img/profissional-abertura.webp` | nome, frase e provas que a cliente consiga comprovar; foto recortada com fundo transparente, 741 x 1470 |
| Sobre | `img/profissional.webp` (1000 x 1250) e `img/clinica.webp` (900 x 1200) | fotos da profissional e do espaço, com autorização |
| Resultados | quatro desenhos ilustrativos | antes e depois reais (900 x 900), com autorização das pacientes; sem eles, tire a seção |
| Credenciais | 5 tecnologias, até 50%, Anvisa | números que a cliente consiga comprovar |
| Vídeos e Mentoria | `data-video` vazio e capas ilustrativas | código do vídeo no YouTube e capa em 540 x 960; sem vídeos, tire a seção e o item do menu |
| Mentoria (`#cursos`) | Método Pele Nova, itens e fala de exemplo | dados do curso; se a cliente não dá curso, tire a seção e o item do menu |
| Tratamentos, sessão, resfriamento e dúvidas | textos de remoção a laser | serviços e equipamentos da cliente |
| Rodapé | endereço, horário, e-mail e perfil de exemplo, aviso de site demonstrativo | dados reais |
| `img/monograma.png` e `monograma-claro.png`, `favicon.svg` | LM | logo ou iniciais da cliente |
| `public/og.jpg` | nome e ilustração | 1200 x 630 com nome e foto; mude o nome do arquivo ao trocar, porque a prévia fica em cache |
| `package.json` e `wrangler.jsonc` | `site-estetica-template` | nome do projeto e do Worker da cliente |
| `tests/e2e/site.spec.ts` | número, nome e quantidades do modelo | os da cliente |
| `index.html` e `public/robots.txt` | `noindex` e `Disallow: /` | tirar os dois quando o site for ao ar no domínio definitivo |

Os vídeos da tinta e do resfriamento não identificam ninguém e podem ficar, ou ser trocados (veja o README).

Depois de trocar, rode `npm test` e `npm run test:e2e` e confira as capturas em `test-results/`. Por fim procure sobras do modelo:

```bash
grep -rnE "Lara|Mendes|00000|[Ee]xemplo|Pele Nova|demonstrativo" index.html src tests public/robots.txt
```
