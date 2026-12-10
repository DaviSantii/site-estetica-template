import { test, expect, type Page } from "@playwright/test";

async function rolarAte(page: Page, y: number) {
  await page.evaluate((alvo) => window.scrollTo(0, alvo), y);
  await page.waitForTimeout(700);
}

async function canvasPintado(page: Page, seletor: string) {
  return page.evaluate((s) => {
    const c = document.querySelector<HTMLCanvasElement>(s)!;
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let soma = 0;
    for (let i = 0; i < d.length; i += 4 * 97) soma += d[i] + d[i + 1] + d[i + 2];
    return soma > 0;
  }, seletor);
}

// o vídeo da tinta é a segunda tela, depois da abertura
async function irAoVideo(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  await page.evaluate(() => scrollTo(0, document.querySelector<HTMLElement>("#topo")!.offsetTop));
  await page.waitForTimeout(700);
}

test("topo e resfriamento carregam, desenham e rolam sem erros", async ({ page }, info) => {
  const erros: string[] = [];
  page.on("console", (m) => m.type() === "error" && erros.push(m.text()));
  page.on("pageerror", (e) => erros.push(e.message));

  await page.goto("/");
  await expect(page.locator("#topo")).toHaveClass(/is-ready/, { timeout: 15000 });
  // o primeiro quadro é desenhado um instante depois de is-ready
  await expect.poll(() => canvasPintado(page, "#topo canvas")).toBe(true);

  await irAoVideo(page);
  // topo: uma frase por gesto no desktop, botão Próximo no celular
  if (info.project.name === "desktop") {
    for (let k = 0; k < 4; k++) {
      await page.screenshot({ path: `test-results/topo-${info.project.name}-${k}.png` });
      await page.mouse.move(700, 450);
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(1700);
    }
  } else {
    const botao = page.locator(".seq__avancar");
    for (let k = 0; k < 4; k++) {
      await page.screenshot({ path: `test-results/topo-${info.project.name}-${k}.png` });
      if (k < 3) {
        await botao.click();
        await page.waitForTimeout(1500);
      }
    }
    await expect(botao).toContainText("Conhecer a clínica");
    await botao.click();
    await page.waitForTimeout(1500);
  }
  await page.screenshot({ path: `test-results/sobre-${info.project.name}.png` });

  await expect(page.locator("#resfriamento")).toHaveClass(/is-ready/, { timeout: 30000 });
  const frio = await page.evaluate(() => {
    const s = document.querySelector<HTMLElement>("#resfriamento")!;
    return { y: s.offsetTop, h: s.offsetHeight };
  });
  for (const f of [0.1, 0.5, 0.9]) {
    await rolarAte(page, Math.round(frio.y + (frio.h - window_h(info.project.name)) * f));
    await page.screenshot({ path: `test-results/frio-${info.project.name}-${f * 100}.png` });
  }
  expect(await canvasPintado(page, "#resfriamento canvas")).toBe(true);

  await rolarAte(page, await page.evaluate(() => document.body.scrollHeight));
  await page.screenshot({ path: `test-results/fim-${info.project.name}.png` });

  expect(erros).toEqual([]);
});

function window_h(projeto: string) {
  return projeto === "celular" ? 664 : 900;
}

test("página inteira para conferência", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(800);
  await page.screenshot({ path: `test-results/inteira-${info.project.name}.png`, fullPage: true });
});

test("com movimento reduzido mostra pôster e frases", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#topo .seq__poster")).toBeVisible();
  await expect(page.locator("#topo .beat").first()).toHaveCSS("opacity", "1");
});

test("links de agendamento apontam para o WhatsApp da clínica", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page.locator("a[data-wa]").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  expect(hrefs.length).toBeGreaterThan(2);
  for (const h of hrefs) expect(h).toMatch(/^https:\/\/wa\.me\/5500000000000\?text=.+/);
  const internos = await page.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
  for (const h of internos) expect(await page.locator(h).count()).toBe(1);
});

test("título único e imagens com texto alternativo", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);
  const semAlt = await page.locator("img:not([alt])").count();
  expect(semAlt).toBe(0);
});

test("desktop: cada gesto da roda para numa frase do topo", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  await page.goto("/");
  await expect(page.locator("#topo")).toHaveClass(/is-ready/, { timeout: 15000 });
  await irAoVideo(page);
  const ini = await page.evaluate(() => scrollY);
  const fim = await page.evaluate(() => document.querySelector<HTMLElement>("#topo")!.offsetHeight - innerHeight);
  const esperado = [0.41, 0.68, 1];
  await page.mouse.move(700, 450);
  for (const p of esperado) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(1700);
    const y = await page.evaluate(() => scrollY);
    expect(Math.abs((y - ini) / fim - p)).toBeLessThan(0.02);
  }
  await page.mouse.wheel(0, 300);
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(ini + fim);
});

test("celular: o topo ocupa uma tela e o botão passa as frases", async ({ page }, info) => {
  test.skip(info.project.name !== "celular");
  await page.goto("/");
  await irAoVideo(page);
  const alturaTopo = await page.evaluate(() => document.querySelector<HTMLElement>("#topo")!.offsetHeight);
  expect(alturaTopo).toBeLessThanOrEqual(await page.evaluate(() => innerHeight));
  const botao = page.locator(".seq__avancar");
  await expect(botao).toBeVisible();
  await expect(botao).toContainText("1 / 4");
  const caixa = await botao.boundingBox();
  expect(caixa!.y + caixa!.height).toBeLessThanOrEqual(await page.evaluate(() => innerHeight));
});

test("fora dos buscadores até o lançamento e com dúvidas frequentes", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  await expect(page.locator(".duvidas details")).toHaveCount(5);
  await expect(page.locator("#sobre img")).toHaveCount(2);
});

test("todas as imagens da página existem", async ({ page, request }) => {
  await page.goto("/");
  const srcs = await page.locator("img").evaluateAll((is) => is.map((i) => (i as HTMLImageElement).getAttribute("src")!));
  for (const src of srcs) expect((await request.get(src)).status(), src).toBe(200);
});

test("WhatsApp em bolinha desde o topo, sem cobrir o botão Próximo", async ({ page }, info) => {
  await page.goto("/");
  const bolinha = page.locator(".wa-flutuante");
  await expect(bolinha).toBeVisible();
  await expect(bolinha).toHaveAttribute("href", /wa\.me\/5500000000000/);
  const b = (await bolinha.boundingBox())!;
  expect(Math.abs(b.width - b.height)).toBeLessThan(1);
  if (info.project.name === "celular") {
    await irAoVideo(page);
    const a = (await page.locator(".seq__avancar").boundingBox())!;
    expect(a.x + a.width).toBeLessThanOrEqual(b.x);
  }
});

test("Mentoria no menu e link das turmas direto no WhatsApp", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('.menu a[href="#cursos"]')).toHaveText("Mentoria");
  await expect(page.locator("#cursos")).toHaveCount(1);
  const link = page.locator("#cursos a.btn");
  await expect(link).toHaveAttribute("href", /wa\.me\/5500000000000\?text=.*turmas/);
  expect(await page.locator('a[href*="w.app"]').count()).toBe(0);
});

test("vídeos abrem o player do YouTube sem cookies", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".videos .video")).toHaveCount(4);
  await page.locator(".video").first().scrollIntoViewIfNeeded();
  // no modelo os vídeos vêm sem código; com um código, o player abre
  await page.locator(".video").first().evaluate((b: HTMLElement) => (b.dataset.video = "VIDEO_TESTE"));
  await page.locator(".video").first().click();
  await expect(page.locator(".player")).toBeVisible();
  await expect(page.locator(".player iframe")).toHaveAttribute("src", /youtube-nocookie\.com\/embed\/VIDEO_TESTE/);
  await page.locator(".player__fechar").click();
  await expect(page.locator(".player iframe")).toHaveCount(0);
});

test("as sequências não guardam todos os quadros descompactados", async ({ page }, info) => {
  test.setTimeout(90000);
  await page.goto("/");
  await expect(page.locator("#topo")).toHaveClass(/is-ready/, { timeout: 15000 });
  const limite = info.project.name === "celular" ? 16 : 24;
  // espera as duas sequências baixarem e percorre a página inteira
  await page.waitForFunction(() => (window as unknown as { __carregadas?: boolean }).__carregadas === true, null, { timeout: 60000 });
  if (info.project.name === "celular") {
    for (let k = 0; k < 3; k++) { await page.locator(".seq__avancar").click(); await page.waitForTimeout(1400); }
  }
  const total = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < total; y += 300) {
    await page.evaluate((v) => scrollTo(0, v), y);
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(800);
  const [topo, frio] = await page.evaluate(() => (window as unknown as { __quadros: () => number[] }).__quadros());
  expect(topo).toBeGreaterThan(0);
  expect(frio).toBeGreaterThan(0);
  expect(topo).toBeLessThanOrEqual(limite + 4);
  expect(frio).toBeLessThanOrEqual(limite + 4);
});

test("desktop: girar a roda sem parar sai do topo em poucos segundos", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  await page.goto("/");
  await expect(page.locator("#topo")).toHaveClass(/is-ready/, { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  const fim = await page.evaluate(() => document.querySelector<HTMLElement>("#topo")!.offsetHeight - innerHeight);
  const ini = await page.evaluate(() => document.querySelector<HTMLElement>("#topo")!.offsetTop);
  await page.mouse.move(700, 450);
  const inicio = Date.now();
  let saiu = 0;
  while (Date.now() - inicio < 6000) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(70);
    if ((await page.evaluate(() => scrollY)) > ini + fim + 50) { saiu = Date.now() - inicio; break; }
  }
  expect(saiu, "não saiu do topo em 6 s").toBeGreaterThan(0);
  expect(saiu).toBeLessThan(4600);
});

test("desktop: um gesto de trackpad com inércia avança só uma frase", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  await page.goto("/");
  await expect(page.locator("#topo")).toHaveClass(/is-ready/, { timeout: 15000 });
  await irAoVideo(page);
  const ini = await page.evaluate(() => scrollY);
  const fim = await page.evaluate(() => document.querySelector<HTMLElement>("#topo")!.offsetHeight - innerHeight);
  await page.mouse.move(700, 450);
  // ritmo real de trackpad, um evento a cada 16 ms: dedo deslizando e depois a inércia perdendo força
  await page.evaluate(async () => {
    const forcas = [6, 14, 26, 38, 44, 44, 43, ...Array.from({ length: 70 }, (_, k) => Math.max(1, Math.round(42 * Math.pow(0.95, k))))];
    for (const f of forcas) {
      window.dispatchEvent(new WheelEvent("wheel", { deltaY: f, clientX: 700, clientY: 450, bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 16));
    }
  });
  await page.waitForTimeout(1500);
  const p = ((await page.evaluate(() => scrollY)) - ini) / fim;
  expect(Math.abs(p - 0.41)).toBeLessThan(0.02);
});

test("celular: deslizar o dedo no topo também passa as frases", async ({ page, context }, info) => {
  test.skip(info.project.name !== "celular");
  await page.goto("/");
  await expect(page.locator("#topo")).toHaveClass(/is-ready/, { timeout: 15000 });
  await irAoVideo(page);
  const ini = await page.evaluate(() => scrollY);
  const cdp = await context.newCDPSession(page);
  const deslizar = async (de: number, ate: number) => {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 190, y: de }] });
    for (let i = 1; i <= 12; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 190, y: de + ((ate - de) * i) / 12 }] });
      await page.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(1500);
  };
  const conta = page.locator(".seq__avancar-conta");
  await deslizar(520, 260);
  await expect(conta).toHaveText("2 / 4");
  expect(await page.evaluate(() => scrollY)).toBe(ini);
  await deslizar(520, 260);
  await deslizar(520, 260);
  await expect(page.locator(".seq__avancar-texto")).toHaveText("Conhecer a clínica");
  expect(await page.evaluate(() => scrollY)).toBe(ini);
  // para baixo volta uma frase
  await deslizar(260, 520);
  await expect(conta).toHaveText("3 / 4");
  await deslizar(520, 260);
  // na última frase o deslize rola a página
  await deslizar(520, 200);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(ini + 100);
  // o botão continua funcionando junto
  await page.evaluate(() => scrollTo(0, document.querySelector<HTMLElement>("#topo")!.offsetTop));
  await page.waitForTimeout(400);
  await deslizar(260, 520);
  await page.locator(".seq__avancar").click();
  await page.waitForTimeout(1500);
  await expect(page.locator(".seq__avancar-texto")).toHaveText("Conhecer a clínica");
});

test("celular: o nome fica parado e as seções deslizam na pílula do topo", async ({ page }, info) => {
  test.skip(info.project.name !== "celular");
  await page.goto("/");
  await expect(page.locator("#topo")).toHaveClass(/is-ready/, { timeout: 15000 });
  const pilula = page.locator("#topbar");
  const trilho = pilula.locator(".topbar__trilho");
  const nome = pilula.locator(".marca");
  const nomeAntes = (await nome.boundingBox())!;
  await expect(pilula.locator(".menu a")).toHaveCount(6);
  await expect(pilula.locator(".btn--small")).toHaveText("Agendar avaliação");
  // uma linha só, com mais conteúdo do que cabe: desliza para o lado
  const caixa = (await pilula.boundingBox())!;
  expect(caixa.height).toBeLessThan(70);
  expect(await trilho.evaluate((m) => m.scrollWidth > m.clientWidth + 100)).toBe(true);
  await trilho.evaluate((m) => m.scrollTo({ left: m.scrollWidth }));
  await expect(pilula.locator(".btn--small")).toBeInViewport({ ratio: 0.95 });
  expect((await nome.boundingBox())!.x).toBe(nomeAntes.x);
  await expect(nome).toBeInViewport({ ratio: 1 });
  expect((await trilho.boundingBox())!.x).toBeGreaterThanOrEqual(nomeAntes.x + nomeAntes.width);
  // o texto do topo começa abaixo da pílula
  const fraseY = await page.evaluate(() => document.querySelector("#topo .beat")!.getBoundingClientRect().top - document.querySelector("#topo")!.getBoundingClientRect().top);
  expect(fraseY).toBeGreaterThan(caixa.y + caixa.height);
  // tocar em Mentoria leva até a seção logo abaixo da pílula e centraliza o item na pílula
  await trilho.evaluate((m) => m.scrollTo({ left: 0 }));
  await pilula.locator('.menu a[href="#cursos"]').click();
  await page.waitForTimeout(2500);
  const topoCursos = await page.evaluate(() => document.querySelector("#cursos")!.getBoundingClientRect().top);
  expect(topoCursos).toBeGreaterThan(caixa.y + caixa.height - 2);
  expect(topoCursos).toBeLessThan(caixa.y + caixa.height + 60);
  await expect(pilula.locator('.menu a[href="#cursos"]')).toHaveClass(/is-ativo/);
  await expect(pilula.locator('.menu a[href="#cursos"]')).toBeInViewport({ ratio: 1 });
});

test("as seções não mudam de altura quando as fotos carregam", async ({ page }) => {
  await page.goto("/");
  const antes = await page.evaluate(() => document.querySelector("#experiencia")!.getBoundingClientRect().height);
  await page.evaluate(() => document.querySelector("#experiencia")!.scrollIntoView());
  await page.waitForTimeout(2000);
  const depois = await page.evaluate(() => document.querySelector("#experiencia")!.getBoundingClientRect().height);
  expect(Math.abs(depois - antes)).toBeLessThan(2);
});

for (const [caso, alturaInicial] of [["alta", 820], ["baixa", 503]] as const) {
  test(`celular: topo se acerta quando a página abre com a tela ${caso} demais`, async ({ page }, info) => {
    test.skip(info.project.name !== "celular");
    const { width, height } = page.viewportSize()!;
    await page.setViewportSize({ width, height: alturaInicial });
    await page.goto("/");
    await expect(page.locator("#topo")).toHaveClass(/is-ready/, { timeout: 15000 });
    const alturaTopo = () => page.evaluate(() => Math.round(document.querySelector("#topo")!.getBoundingClientRect().height));
    expect(await alturaTopo()).toBe(alturaInicial);
    // o navegador termina de abrir e a área visível muda, com a mesma largura
    await page.setViewportSize({ width, height });
    await expect.poll(alturaTopo).toBe(height);
    await expect(page.locator(".abertura__chamada .btn")).toBeInViewport({ ratio: 1 });
    // com a página rolada, a barra do navegador recolhendo não pode mexer no topo
    await page.evaluate(() => scrollTo(0, 400));
    await page.waitForTimeout(300);
    await page.setViewportSize({ width, height: height + 80 });
    await page.waitForTimeout(800);
    expect(await alturaTopo()).toBe(height);
    // de volta ao início, o topo ocupa a tela que está visível
    await page.evaluate(() => scrollTo(0, 0));
    await expect.poll(alturaTopo).toBe(height + 80);
  });
}

test("abertura: a profissional é a primeira tela, com nome, provas e botão de agendar", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(2200);
  const alturaTela = await page.evaluate(() => innerHeight);
  const secao = (await page.locator("#inicio").boundingBox())!;
  expect(secao.y).toBe(0);
  expect(Math.abs(secao.height - alturaTela)).toBeLessThan(2);
  await expect(page.locator("h1")).toHaveText(/Lara\s+Mendes/);
  await expect(page.locator("h1")).toBeInViewport();
  await expect(page.locator(".abertura__provas li")).toHaveCount(4);
  for (const li of await page.locator(".abertura__provas li").all()) await expect(li).toBeInViewport({ ratio: 1 });
  const botao = page.locator(".abertura__chamada .btn");
  await expect(botao).toBeInViewport({ ratio: 1 });
  await expect(botao).toHaveAttribute("href", /wa\.me\/5500000000000/);
  expect(await page.locator(".abertura__foto").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  // nada se sobrepõe: nome, frase, provas e bolinha
  const base = (await page.locator(".abertura__base").boundingBox())!;
  const nome = (await page.locator("h1").boundingBox())!;
  expect(nome.y + nome.height).toBeLessThanOrEqual(base.y + 1);
  const b = (await botao.boundingBox())!;
  const bolinha = (await page.locator(".wa-flutuante").boundingBox())!;
  expect(b.x + b.width).toBeLessThanOrEqual(bolinha.x);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("desktop: um gesto leva da abertura ao vídeo e outro volta", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  await page.goto("/");
  await page.waitForTimeout(1500);
  const ini = await page.evaluate(() => document.querySelector<HTMLElement>("#topo")!.offsetTop);
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(1500);
  expect(Math.abs((await page.evaluate(() => scrollY)) - ini)).toBeLessThan(2);
  await page.mouse.wheel(0, -120);
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(2);
});

test("celular: um deslize leva da abertura ao vídeo e outro volta", async ({ page, context }, info) => {
  test.skip(info.project.name !== "celular");
  await page.goto("/");
  await page.waitForTimeout(3200);
  const ini = await page.evaluate(() => document.querySelector<HTMLElement>("#topo")!.offsetTop);
  const cdp = await context.newCDPSession(page);
  const deslizar = async (de: number, ate: number) => {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 190, y: de }] });
    for (let i = 1; i <= 12; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 190, y: de + ((ate - de) * i) / 12 }] });
      await page.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(1500);
  };
  await deslizar(500, 250);
  expect(await page.evaluate(() => scrollY)).toBe(ini);
  await expect(page.locator(".seq__avancar-conta")).toHaveText("1 / 4");
  await expect(page.locator(".seq__avancar")).toBeInViewport({ ratio: 1 });
  await deslizar(250, 500);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(2);
  // parou entre as duas telas: encaixa na mais próxima
  await page.evaluate((y) => scrollTo(0, y), Math.round(ini * 0.7));
  await page.waitForTimeout(2000);
  expect(await page.evaluate(() => scrollY)).toBe(ini);
});

test("a pílula mantém o fundo até o fim da página", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(1500);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1500);
  await expect(page.locator("#topbar")).toHaveClass(/is-solid/);
});

test("celular: ao chegar no Sobre o botão Próximo já sumiu", async ({ page }, info) => {
  test.skip(info.project.name !== "celular");
  await page.goto("/");
  await expect(page.locator("#topo")).toHaveClass(/is-ready/, { timeout: 15000 });
  await expect(page.locator(".seq__avancar")).toHaveCSS("opacity", "1");
  await page.locator('.menu a[href="#sobre"]').click();
  await expect(page.locator(".seq__avancar")).toHaveCSS("opacity", "0");
});

test("não sobra marcador para preencher e os resultados vêm logo depois do Sobre", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body")).not.toContainText("[[preencher");
  expect(await page.locator("#sobre").evaluate((s) => s.nextElementSibling?.id)).toBe("resultados");
  await expect(page.locator("#resultados img")).toHaveCount(4);
});

test("a prévia do link aponta para uma imagem que existe no site", async ({ page, request }) => {
  await page.goto("/");
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  const r = await request.get(new URL(og!).pathname);
  expect(r.status()).toBe(200);
  expect(r.headers()["content-type"]).toBe("image/jpeg");
});

test("Mentoria mostra os quatro itens e, sem código, o vídeo avisa que falta", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".cursos__itens li")).toHaveCount(4);
  await expect(page.locator("#cursos .video")).toHaveCount(2);
  await page.locator("#cursos .video").last().click();
  await expect(page.locator(".player iframe")).toHaveCount(0);
  await expect(page.locator(".player__vazio")).toBeVisible();
});
