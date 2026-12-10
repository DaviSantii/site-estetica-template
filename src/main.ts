import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initSequence, frameUrl, type Sequence } from "./sequence";
import { applyBeats } from "./beats";
import { initReveals } from "./reveal";
import { ligarWhatsapp } from "./contato";
import { ligarVideos } from "./videos";
import { PARADAS, proximaParada, paradaMaisProxima, estaEmParada, ehNovoGesto, arrasteConclui } from "./passos";
import "./styles.css";

gsap.registerPlugin(ScrollTrigger);

// Igual ao número de quadros usado em scripts/extrair-quadros.sh
const FRAMES = 150;

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = matchMedia("(max-width: 768px)").matches;

ligarWhatsapp();
ligarVideos();

const topbar = document.querySelector<HTMLElement>("#topbar")!;
const hero = document.querySelector<HTMLElement>("#topo")!;
const frio = document.querySelector<HTMLElement>("#resfriamento")!;
const avancar = hero.querySelector<HTMLButtonElement>(".seq__avancar");
const barra = hero.querySelector<HTMLElement>(".seq__progresso span");

let lenis: Lenis | undefined;

const suave = (t: number) => 1 - Math.pow(1 - t, 3);

if (!reduce) {
  // no desktop cada gesto de rolagem dentro do topo leva até a próxima frase inteira
  const fimHero = () => hero.offsetHeight - window.innerHeight;
  let andando = false;
  let inicioAnimacao = 0;
  let ultimoEvento = 0;
  let ultimaForca = 0;
  // gesto feito durante a animação: vale assim que ela termina, para quem rola sem parar não ficar preso
  let pendente: 0 | 1 | -1 = 0;
  // a abertura vem antes do topo com o vídeo: as paradas são o início da página e as frases do vídeo
  const proximaAltura = (y: number, direcao: 1 | -1): number | null => {
    const ini = hero.offsetTop;
    if (y < ini - 1) return direcao > 0 ? ini : y > 1 ? 0 : null;
    const alvo = proximaParada((y - ini) / fimHero(), direcao);
    if (alvo !== null) return ini + alvo * fimHero();
    return direcao < 0 ? 0 : null;
  };
  const irPara = (altura: number) => {
    andando = true;
    inicioAnimacao = performance.now();
    lenis!.scrollTo(altura, {
      duration: 0.8,
      easing: suave,
      lock: true,
      force: true,
      onComplete: () => {
        andando = false;
        if (pendente) {
          const d = pendente;
          pendente = 0;
          const alvo = proximaAltura(lenis!.scroll, d);
          if (alvo !== null) irPara(alvo);
        }
      },
    });
  };

  lenis = new Lenis({
    lerp: 0.09,
    virtualScroll: ({ deltaY, event }) => {
      if (mobile || !(event instanceof WheelEvent) || event.ctrlKey) return true;
      const agora = performance.now();
      const forca = Math.abs(deltaY);
      const novo = ehNovoGesto(agora - ultimoEvento, forca, ultimaForca);
      ultimoEvento = agora;
      ultimaForca = forca;
      const fim = hero.offsetTop + fimHero();
      const y = lenis!.scroll;
      const noTopo = y < fim - 1 || (y <= fim + 1 && deltaY < 0);
      if (!noTopo) return true;
      if (event.cancelable) event.preventDefault();
      if (forca < 4) return false;
      const direcao = deltaY > 0 ? 1 : -1;
      if (andando) {
        // os primeiros 250 ms ainda são o mesmo gesto que começou a animação
        if (novo && agora - inicioAnimacao > 250) pendente = direcao;
        return false;
      }
      // fora da animação só um gesto novo avança; o fim da inércia do trackpad não conta
      if (!novo) return false;
      const alvo = proximaAltura(y, direcao);
      if (alvo === null) return deltaY > 0;
      irPara(alvo);
      return false;
    },
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // se a rolagem parar entre duas frases (barra de rolagem, teclado), completa até a mais próxima
  if (!mobile) {
    let espera = 0;
    lenis.on("scroll", () => {
      clearTimeout(espera);
      espera = window.setTimeout(() => {
        const ini = hero.offsetTop;
        const y = lenis!.scroll;
        if (andando || lenis!.isScrolling || y <= 0 || y >= ini + fimHero() - 1) return;
        if (y < ini - 1) return irPara(y < ini / 2 ? 0 : ini);
        const p = (y - ini) / fimHero();
        if (!estaEmParada(p)) irPara(ini + paradaMaisProxima(p) * fimHero());
      }, 160);
    });
  }

  const criar = (section: HTMLElement, manual: boolean): Sequence => {
    const nome = section.dataset.seq!;
    const beats = [...section.querySelectorAll<HTMLElement>(".beat")];
    const seq = initSequence({
      canvas: section.querySelector("canvas")!,
      section,
      frameCount: FRAMES,
      focusX: mobile ? 0.5 : 0.72,
      manual,
      maxDecodificados: mobile ? 16 : 24,
      src: (i) => frameUrl(nome, mobile ? "mobile" : "desktop", i),
      onFirstFrame: () => section.classList.add("is-ready"),
      onProgress: (p) => {
        applyBeats(p, beats);
        section.classList.toggle("is-rolando", p > 0.03);
        if (section === hero && barra) barra.style.transform = `scaleX(${p})`;
      },
    });
    applyBeats(0, beats);
    return seq;
  };

  const seqTopo = criar(hero, mobile);
  const seqFrio = criar(frio, false);
  // a segunda sequência só começa a baixar quando a primeira terminar
  // usado pelos testes para conferir que a memória fica limitada
  const w = window as unknown as { __quadros?: () => number[]; __carregadas?: boolean };
  w.__quadros = () => [seqTopo.decodificados(), seqFrio.decodificados()];
  seqTopo
    .load()
    .then(() => seqFrio.load())
    .then(() => (w.__carregadas = true));

  // no celular o topo ocupa uma tela e um botão passa as frases antes da rolagem da página
  if (mobile && avancar) {
    hero.classList.add("seq--botao");
    // altura visível de verdade: no Chrome do iPhone a barra de baixo cobre parte de 100svh
    let alturaTela = 0;
    const ajustaAltura = () => {
      const vv = window.visualViewport;
      const medidas = [window.innerHeight, vv && vv.height * vv.scale, document.documentElement.clientHeight].filter(
        (n): n is number => !!n,
      );
      const altura = Math.floor(Math.min(...medidas));
      if (Math.abs(altura - alturaTela) < 2) return;
      alturaTela = altura;
      document.documentElement.style.setProperty("--altura-tela", `${altura}px`);
      ScrollTrigger.refresh();
    };
    ajustaAltura();
    // a primeira medida pode sair errada: digitando o endereço, o teclado ainda está aberto ou a página
    // foi carregada antes de aparecer. Mede de novo, mas só no início da página, para a barra do
    // navegador recolhendo durante a rolagem não mexer no topo; girar a tela mede sempre
    let largura = window.innerWidth;
    let espera = 0;
    const remedir = () => {
      clearTimeout(espera);
      espera = window.setTimeout(() => {
        if (window.scrollY > 1 && window.innerWidth === largura) return;
        largura = window.innerWidth;
        ajustaAltura();
      }, 120);
    };
    window.addEventListener("resize", remedir);
    window.visualViewport?.addEventListener("resize", remedir);
    window.addEventListener("pageshow", remedir);
    document.addEventListener("visibilitychange", remedir);
    window.addEventListener("scroll", () => window.scrollY <= 1 && remedir(), { passive: true });
    // nem todo navegador avisa a mudança de tamanho na abertura
    [300, 1000, 2500].forEach((ms) => setTimeout(remedir, ms));

    const estado = { p: 0 };
    const rotulo = avancar.querySelector<HTMLElement>(".seq__avancar-texto")!;
    const contador = avancar.querySelector<HTMLElement>(".seq__avancar-conta")!;
    const atualiza = () => {
      const i = PARADAS.indexOf(paradaMaisProxima(estado.p));
      const ultima = i === PARADAS.length - 1;
      rotulo.textContent = ultima ? "Conhecer a clínica" : "Próximo";
      contador.textContent = ultima ? "↓" : `${i + 1} / ${PARADAS.length}`;
      avancar.classList.toggle("is-ultima", ultima);
    };
    atualiza();
    const animarAte = (alvo: number, duracao = 1.2) => {
      gsap.killTweensOf(estado);
      gsap.to(estado, {
        p: alvo,
        duration: duracao,
        ease: "power2.inOut",
        onUpdate: () => seqTopo.setProgress(estado.p),
        onComplete: atualiza,
      });
    };
    avancar.addEventListener("click", () => {
      if (gsap.isTweening(estado)) return;
      const alvo = proximaParada(estado.p, 1);
      if (alvo === null) {
        lenis!.scrollTo("#sobre", { offset: -70 });
        return;
      }
      animarAte(alvo);
    });

    // da abertura para o vídeo um deslize troca a tela inteira, para nenhuma das duas ficar pela metade
    const abertura = document.querySelector<HTMLElement>("#inicio")!;
    let trocando = false;
    const trocarTela = (altura: number) => {
      if (trocando) return;
      trocando = true;
      lenis!.scrollTo(altura, { duration: 0.8, easing: suave, lock: true, force: true, onComplete: () => (trocando = false) });
    };
    let dedo: number | null = null;
    abertura.addEventListener("touchstart", (e) => (dedo = e.touches.length === 1 && window.scrollY <= 1 ? e.touches[0].clientY : null), { passive: true });
    abertura.addEventListener(
      "touchmove",
      (e) => {
        if (dedo === null) return;
        const dy = dedo - e.touches[0].clientY;
        if (dy < 2 && !trocando) return;
        if (e.cancelable) e.preventDefault();
        if (dy > 10) trocarTela(hero.offsetTop);
      },
      { passive: false },
    );
    // se a página parar entre as duas telas, encaixa na mais próxima
    let tocando = false;
    let encaixe = 0;
    const encaixar = () => {
      clearTimeout(encaixe);
      encaixe = window.setTimeout(() => {
        const y = window.scrollY;
        const ini = hero.offsetTop;
        if (tocando || trocando || y <= 1 || y >= ini - 1) return;
        trocarTela(y < ini / 2 ? 0 : ini);
      }, 180);
    };
    window.addEventListener("scroll", encaixar, { passive: true });
    window.addEventListener("touchstart", () => (tocando = true), { passive: true });
    for (const fim of ["touchend", "touchcancel"]) {
      window.addEventListener(fim, () => {
        tocando = false;
        encaixar();
      });
    }

    // deslizar o dedo no topo também passa as frases; o vídeo acompanha o dedo e completa ao soltar
    let toque: { y: number; t: number; base: number; alvo: number | null; ativo: boolean; arraste: number } | null = null;
    const alturaArraste = () => window.innerHeight * 0.5;
    hero.addEventListener(
      "touchstart",
      (e) => {
        // só com o vídeo encaixado na tela
        if (e.touches.length !== 1 || Math.abs(hero.getBoundingClientRect().top) > 2) return (toque = null);
        gsap.killTweensOf(estado);
        const base = paradaMaisProxima(estado.p);
        toque = { y: e.touches[0].clientY, t: performance.now(), base, alvo: null, ativo: false, arraste: 0 };
      },
      { passive: true },
    );
    hero.addEventListener(
      "touchmove",
      (e) => {
        if (!toque) return;
        const dy = toque.y - e.touches[0].clientY; // positivo: dedo subindo, avança
        if (!toque.ativo) {
          if (Math.abs(dy) < 2) return;
          const alvo = proximaParada(toque.base, dy > 0 ? 1 : -1);
          if (alvo === null) {
            toque = null;
            // antes da primeira frase volta para a abertura; depois da última o dedo rola a página
            if (dy < 0) {
              if (e.cancelable) e.preventDefault();
              trocarTela(0);
            }
            return;
          }
          toque.alvo = alvo;
          toque.ativo = true;
        }
        if (e.cancelable) e.preventDefault();
        toque.arraste = dy;
        const frac = Math.min(1, Math.max(0, Math.abs(dy) / alturaArraste()));
        estado.p = toque.base + (toque.alvo! - toque.base) * frac;
        seqTopo.setProgress(estado.p);
      },
      { passive: false },
    );
    const soltar = () => {
      if (!toque?.ativo) return (toque = null);
      const { base, alvo, arraste, t } = toque;
      toque = null;
      const conclui = arrasteConclui(arraste, window.innerHeight, performance.now() - t);
      animarAte(conclui ? alvo! : base, 0.7);
    };
    hero.addEventListener("touchend", soltar);
    hero.addEventListener("touchcancel", soltar);
  }
} else {
  hero.classList.add("seq--estatico");
  frio.classList.add("seq--estatico");
}

ScrollTrigger.create({
  trigger: hero,
  start: "bottom 60%",
  // passa do fim da página, senão a pílula perde o fundo na última posição
  end: () => ScrollTrigger.maxScroll(window) + 1000,
  onToggle: (self) => {
    topbar.classList.toggle("is-solid", self.isActive);
    // o botão Próximo some ao sair do vídeo, senão aparece por trás da pílula
    hero.classList.toggle("seq--saiu", self.isActive);
  },
});

document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const alvo = a.getAttribute("href")!;
    if (alvo.length < 2) return;
    const el = document.querySelector<HTMLElement>(alvo);
    if (!el) return;
    e.preventDefault();
    const folga = topbar.offsetHeight + 24;
    if (lenis) lenis.scrollTo(el, { offset: alvo === "#inicio" || alvo === "#topo" ? 0 : -folga });
    else el.scrollIntoView();
  });
});

// marca no menu a seção que está na tela; na faixa do celular, rola até a pílula dela aparecer
const menu = document.querySelector<HTMLElement>(".menu");
if (menu) {
  const trilho = topbar.querySelector<HTMLElement>(".topbar__trilho")!;
  const links = [...menu.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const marcar = (ativo?: HTMLAnchorElement) => {
    links.forEach((a) => a.classList.toggle("is-ativo", a === ativo));
    // no celular a pílula desliza: leva a seção marcada para o meio dela
    if (ativo && trilho.scrollWidth > trilho.clientWidth) {
      trilho.scrollTo({ left: ativo.offsetLeft - (trilho.clientWidth - ativo.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    }
  };
  for (const a of links) {
    const sec = document.querySelector<HTMLElement>(a.getAttribute("href")!);
    if (!sec) continue;
    ScrollTrigger.create({
      trigger: sec,
      start: "top 45%",
      end: "bottom 45%",
      onToggle: (self) => {
        if (self.isActive) marcar(a);
        else if (a.classList.contains("is-ativo")) marcar();
      },
    });
  }
}

initReveals(reduce);
document.fonts.ready.then(() => ScrollTrigger.refresh());
