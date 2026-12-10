# Site cinematográfico para clínica de estética e laser

Site estático para clínicas em que a profissional é a marca. A primeira tela mostra quem ela é e por que escolher ela; em seguida a rolagem controla quadro a quadro o vídeo de uma gota de tinta que se desfaz, como o laser faz com o pigmento da tatuagem. Começou como projeto freelance para uma cliente real; este repositório é a versão base, com profissional, textos, contatos e imagens fictícios.

**Demonstração ao vivo:** https://site-estetica-template.davi-santiago-6-68d.workers.dev

![Abertura no desktop, com o nome da profissional e as provas](docs/capturas/abertura.webp)

## Resumo

| | |
|---|---|
| Papel | Desenvolvimento completo: direção visual a partir do vídeo, textos, front-end, testes, desempenho e publicação |
| Stack | TypeScript, Vite, GSAP (ScrollTrigger), Lenis, Canvas 2D, Vitest, Playwright, ffmpeg, Cloudflare Workers |
| Testes | 22 unitários (Vitest) e 45 execuções de ponta a ponta (Playwright) contra o build de produção, no desktop e no iPhone 13 emulado |
| Acessibilidade | `prefers-reduced-motion` com página parada e textos visíveis, contraste calculado, navegação por teclado e textos alternativos |

## O que o site faz

- **Abertura de autoridade.** Nome gigante, foto recortada sobre um arco, quatro provas e o botão de agendar, sempre numa tela só, do celular pequeno ao notebook baixo.
- **Vídeo em passos.** O vídeo vira 150 quadros WebP (4,4 MB no desktop e 3,5 MB no celular) desenhados num canvas. No desktop, o `virtualScroll` do Lenis intercepta a roda só dentro do vídeo e cada gesto leva até a próxima frase inteira.
- **Celular com botão e com o dedo.** O vídeo ocupa uma tela e a pessoa avança pelo botão "Próximo" ou deslizando: o vídeo acompanha o dedo e completa a frase ao soltar.
- **Menu em pílula.** No celular o nome fica parado e as seções deslizam para o lado, com a seção atual sempre centralizada.
- **Vídeos do YouTube sem peso.** O iframe só é criado no clique, dentro de um `<dialog>`, pelo endereço sem cookies.
- **Resto da página.** Antes e depois logo após a apresentação, credenciais, tratamentos, uma segunda sequência com o resfriamento, mentoria para profissionais, dúvidas sem JavaScript e agendamento pelo WhatsApp com mensagem pronta.

![O site no celular: abertura, vídeo e mentoria](docs/capturas/celular.webp)

## Problemas que apareceram no caminho

- **O iPhone fechava a aba.** Com duas sequências de 150 quadros descompactados, a página passava de 1 GB de memória e o Chrome do iPhone desistia. Agora os quadros ficam guardados em WebP e só os 16 mais próximos da posição atual (24 no desktop) ficam descompactados, com `ImageBitmap.close()` nos demais. Um teste percorre a página e confere esse limite.
- **Sensação de ficar preso no vídeo.** A primeira trava descartava os gestos feitos durante a animação. Hoje o último gesto fica guardado e a inércia do trackpad é reconhecida pela força e pelo ritmo dos eventos, então um gesto avança uma frase e quem gira a roda sem parar sai em poucos segundos. Os dois casos têm teste.
- **Altura errada ao digitar o endereço.** Abrindo a página com o teclado ainda na tela, o iPhone informava uma altura que mudava logo depois. A medida é refeita nos primeiros segundos e quando a área visível muda, mas só com a página no início.
- **Menu parando antes da seção.** Uma foto com `loading="lazy"` sem largura definida empurrava a página 427 px no meio da rolagem. A moldura ganhou tamanho fixo e um teste confere que a seção não muda de altura.

![Antes e depois, com desenhos ilustrativos](docs/capturas/resultados.webp)

## Testes

A lógica pura (quadro pelo progresso, recorte tipo `cover`, ordem de carga, opacidade das frases, paradas e gestos) tem teste unitário. Os de ponta a ponta conferem comportamento:

- o canvas pinta e a rolagem não gera erro no console;
- cada gesto da roda ou do dedo para numa frase inteira, para a frente e para trás;
- a abertura cabe numa tela, sem nada sobreposto e sem rolagem lateral;
- os links de contato têm destino válido, as imagens existem e a prévia do link funciona;
- com movimento reduzido, tudo aparece parado e legível.

```bash
npm test
npx playwright install chromium
npm run test:e2e
```

## Rodar e publicar

```bash
npm ci
npm run dev
npm run deploy   # Cloudflare Workers com arquivos estáticos; precisa de npx wrangler login
```

Os quadros saem do vídeo com ffmpeg (`libwebp`). Os argumentos são o vídeo, o nome da sequência, o número de quadros, o foco horizontal do recorte do celular e, se quiser, início e fim em segundos:

```bash
npm run quadros -- caminho/do/video.mp4 tinta 150 0.95 0 6.5
```

Depois de trocar o vídeo, atualize `FRAMES` em `src/main.ts`, os intervalos `data-from`/`data-to` das frases em `index.html` e as paradas em `src/passos.ts`.

## Documentação

- `docs/arquitetura.md`: decisões técnicas, memória dos quadros, publicação e medições.
- `docs/design.md`: paleta tirada do vídeo, tipografia, frases e ordem das seções.
- `docs/personalizar.md`: tudo o que é fictício e o que trocar para uma cliente nova.
