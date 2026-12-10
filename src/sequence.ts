import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function frameIndexFromProgress(progress: number, frameCount: number): number {
  const p = Math.min(1, Math.max(0, progress));
  return Math.round(p * (frameCount - 1));
}

export function coverRect(imgW: number, imgH: number, boxW: number, boxH: number, focusX = 0.5) {
  const scale = Math.max(boxW / imgW, boxH / imgH);
  const w = imgW * scale;
  const h = imgH * scale;
  return { x: (boxW - w) * focusX, y: (boxH - h) / 2, w, h };
}

export function loadOrder(n: number): number[] {
  const seen = new Set<number>();
  const order: number[] = [];
  const push = (i: number) => {
    if (i >= 0 && i < n && !seen.has(i)) {
      seen.add(i);
      order.push(i);
    }
  };
  push(0);
  push(n - 1);
  for (let step = 16; step >= 1; step /= 2) {
    for (let i = 0; i < n; i += step) push(i);
  }
  return order;
}

export function nearestLoaded<T>(index: number, frames: (T | undefined)[]): T | undefined {
  for (let d = 0; d < frames.length; d++) {
    if (frames[index - d]) return frames[index - d];
    if (frames[index + d]) return frames[index + d];
  }
  return undefined;
}

// quadros descompactados que devem sair da memória: os mais distantes da posição atual
export function paraDescartar(decodificados: number[], atual: number, limite: number): number[] {
  if (decodificados.length <= limite) return [];
  return [...decodificados]
    .sort((a, b) => Math.abs(b - atual) - Math.abs(a - atual))
    .slice(0, decodificados.length - limite);
}

// índice do quadro mais próximo que satisfaz o teste, ou -1
export function indiceMaisProximo(index: number, total: number, tem: (i: number) => boolean): number {
  for (let d = 0; d < total; d++) {
    if (index - d >= 0 && tem(index - d)) return index - d;
    if (index + d < total && tem(index + d)) return index + d;
  }
  return -1;
}

export function frameUrl(nome: string, variante: "desktop" | "mobile", i: number): string {
  return `/frames/${nome}/${variante}/${String(i + 1).padStart(4, "0")}.webp`;
}

type Options = {
  canvas: HTMLCanvasElement;
  section: HTMLElement;
  frameCount: number;
  src: (i: number) => string;
  focusX?: number;
  start?: string;
  end?: string;
  onProgress?: (p: number) => void;
  onFirstFrame?: () => void;
  // manual: o progresso vem de setProgress (botão do celular), sem ligação com a rolagem
  manual?: boolean;
  // quantos quadros ficam descompactados ao mesmo tempo; o resto fica compactado (webp)
  maxDecodificados?: number;
};

export type Sequence = { load: () => Promise<void>; setProgress: (p: number) => void; decodificados: () => number };

export function initSequence(o: Options): Sequence {
  const ctx = o.canvas.getContext("2d", { alpha: false })!;
  // 150 quadros descompactados passam de 500 MB no celular e o iOS fecha a aba;
  // por isso só os arquivos compactados ficam todos guardados
  const blobs: (Blob | undefined)[] = new Array(o.frameCount);
  const prontos = new Map<number, ImageBitmap>();
  const decodificando = new Set<number>();
  const limite = o.maxDecodificados ?? 24;
  let current = 0;
  let direcao = 1;
  let queued = false;

  const descompactar = (i: number) => {
    const b = blobs[i];
    if (!b || prontos.has(i) || decodificando.has(i)) return;
    decodificando.add(i);
    createImageBitmap(b)
      .then((bmp) => {
        prontos.set(i, bmp);
        for (const k of paraDescartar([...prontos.keys()], current, limite)) {
          prontos.get(k)!.close();
          prontos.delete(k);
        }
        if (Math.abs(i - current) < 8) requestDraw();
      })
      .catch(() => {})
      .finally(() => decodificando.delete(i));
  };

  const draw = () => {
    queued = false;
    // garante o quadro atual e os próximos na direção da rolagem
    const alvo = indiceMaisProximo(current, o.frameCount, (i) => !!blobs[i]);
    if (alvo < 0) return;
    descompactar(alvo);
    for (let k = 1; k <= 3; k++) {
      const j = alvo + k * direcao;
      if (j >= 0 && j < o.frameCount) descompactar(j);
    }
    const i = indiceMaisProximo(current, o.frameCount, (n) => prontos.has(n));
    if (i < 0) return;
    const f = prontos.get(i)!;
    const r = coverRect(f.width, f.height, o.canvas.width, o.canvas.height, o.focusX ?? 0.5);
    ctx.drawImage(f, r.x, r.y, r.w, r.h);
  };
  const requestDraw = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(draw);
    }
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    o.canvas.width = Math.round(o.canvas.clientWidth * dpr);
    o.canvas.height = Math.round(o.canvas.clientHeight * dpr);
    requestDraw();
  };
  new ResizeObserver(resize).observe(o.canvas);
  resize();

  const setProgress = (p: number) => {
    const i = frameIndexFromProgress(p, o.frameCount);
    if (i !== current) {
      direcao = i > current ? 1 : -1;
      current = i;
      requestDraw();
    }
    o.onProgress?.(p);
  };

  if (!o.manual) {
    ScrollTrigger.create({
      trigger: o.section,
      start: o.start ?? "top top",
      end: o.end ?? "bottom bottom",
      scrub: true,
      onUpdate: (self) => setProgress(self.progress),
    });
  }

  let loading: Promise<void> | undefined;
  const load = () => {
    if (loading) return loading;
    const queue = loadOrder(o.frameCount);
    const worker = async () => {
      while (queue.length) {
        const i = queue.shift()!;
        try {
          const res = await fetch(o.src(i));
          if (!res.ok) continue;
          blobs[i] = await res.blob();
          if (i === 0) {
            o.onFirstFrame?.();
            descompactar(0);
          }
          if (Math.abs(i - current) < 8) requestDraw();
        } catch {
          // quadro ausente: o vizinho carregado mais próximo cobre a falha
        }
      }
    };
    loading = Promise.all(Array.from({ length: 6 }, worker)).then(() => undefined);
    return loading;
  };

  return { load, setProgress, decodificados: () => prontos.size };
}
