import { describe, it, expect } from "vitest";
import { frameIndexFromProgress, coverRect, loadOrder, nearestLoaded, frameUrl } from "../../src/sequence";
import { beatState } from "../../src/beats";
import { whatsappLink } from "../../src/contato";

describe("sequência", () => {
  it("mapeia progresso nos limites", () => {
    expect(frameIndexFromProgress(0, 150)).toBe(0);
    expect(frameIndexFromProgress(1, 150)).toBe(149);
    expect(frameIndexFromProgress(-1, 150)).toBe(0);
    expect(frameIndexFromProgress(2, 150)).toBe(149);
    expect(frameIndexFromProgress(0.5, 150)).toBe(75);
  });

  it("cobre a área sem distorcer", () => {
    const r = coverRect(1920, 1080, 1000, 1000);
    expect(r.h).toBeCloseTo(1000);
    expect(r.w / r.h).toBeCloseTo(1920 / 1080);
  });

  it("respeita o foco horizontal ao cortar", () => {
    expect(coverRect(1920, 1080, 1000, 1000, 0).x).toBeCloseTo(0);
    const dir = coverRect(1920, 1080, 1000, 1000, 1);
    expect(dir.x + dir.w).toBeCloseTo(1000);
  });

  it("carrega todos os quadros uma vez, começando pelas pontas", () => {
    const o = loadOrder(150);
    expect(o.slice(0, 2)).toEqual([0, 149]);
    expect(new Set(o).size).toBe(150);
    expect(o.length).toBe(150);
  });

  it("usa o vizinho carregado mais próximo", () => {
    const f = [undefined, "a", undefined, undefined, "b"];
    expect(nearestLoaded(3, f)).toBe("b");
    expect(nearestLoaded(0, f)).toBe("a");
    expect(nearestLoaded(2, [undefined, undefined])).toBeUndefined();
  });

  it("monta o caminho do quadro com quatro dígitos começando em 1", () => {
    expect(frameUrl("tinta", "desktop", 0)).toBe("/frames/tinta/desktop/0001.webp");
    expect(frameUrl("frio", "mobile", 149)).toBe("/frames/frio/mobile/0150.webp");
  });
});

describe("frases", () => {
  it("fica visível dentro do intervalo e some fora", () => {
    expect(beatState(0.3, 0.2, 0.4).opacity).toBe(1);
    expect(beatState(0.9, 0.2, 0.4).opacity).toBe(0);
    expect(beatState(0.1, 0.2, 0.4).opacity).toBe(0);
  });

  it("a primeira frase já aparece no topo da página", () => {
    expect(beatState(0, 0, 0.24).opacity).toBe(1);
  });

  it("entra aos poucos na borda do intervalo", () => {
    const s = beatState(0.18, 0.2, 0.4);
    expect(s.opacity).toBeGreaterThan(0);
    expect(s.opacity).toBeLessThan(1);
    expect(s.y).toBeGreaterThan(0);
  });
});

describe("contato", () => {
  it("gera link do WhatsApp com mensagem codificada", () => {
    expect(whatsappLink("Olá, tudo bem?")).toBe("https://wa.me/5500000000000?text=Ol%C3%A1%2C%20tudo%20bem%3F");
  });
});

import { paraDescartar, indiceMaisProximo } from "../../src/sequence";
describe("memória da sequência", () => {
  it("descarta os quadros mais distantes da posição atual até caber no limite", () => {
    expect(paraDescartar([10, 11, 12], 11, 4)).toEqual([]);
    expect(paraDescartar([0, 50, 51, 52, 149], 51, 3).sort((a, b) => a - b)).toEqual([0, 149]);
  });
  it("acha o índice mais próximo que atende ao teste", () => {
    const tem = new Set([3, 9]);
    expect(indiceMaisProximo(5, 10, (i) => tem.has(i))).toBe(3);
    expect(indiceMaisProximo(8, 10, (i) => tem.has(i))).toBe(9);
    expect(indiceMaisProximo(0, 10, () => false)).toBe(-1);
  });
});
