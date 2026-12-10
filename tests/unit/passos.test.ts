import { describe, it, expect } from "vitest";
import { PARADAS, proximaParada, paradaMaisProxima, estaEmParada } from "../../src/passos";
import { beatState } from "../../src/beats";

describe("paradas do topo", () => {
  it("avança e volta uma frase por gesto", () => {
    expect(proximaParada(0, 1)).toBe(0.41);
    expect(proximaParada(0.41, 1)).toBe(0.68);
    expect(proximaParada(0.68, -1)).toBe(0.41);
    expect(proximaParada(0.5, -1)).toBe(0.41);
  });

  it("libera a rolagem depois da última e antes da primeira", () => {
    expect(proximaParada(1, 1)).toBeNull();
    expect(proximaParada(0, -1)).toBeNull();
  });

  it("completa até a parada mais próxima", () => {
    expect(paradaMaisProxima(0.3)).toBe(0.41);
    expect(paradaMaisProxima(0.9)).toBe(1);
    expect(estaEmParada(0.682)).toBe(true);
    expect(estaEmParada(0.6)).toBe(false);
  });

  it("cada parada mostra uma frase inteira do topo", () => {
    const frases: [number, number][] = [
      [0, 0.24],
      [0.3, 0.52],
      [0.58, 0.78],
      [0.84, 1.2],
    ];
    PARADAS.forEach((p, i) => {
      const [de, ate] = frases[i];
      expect(beatState(p, de, ate).opacity).toBe(1);
      frases.forEach(([d, a], k) => k !== i && expect(beatState(p, d, a).opacity).toBe(0));
    });
  });
});

import { urlDoVideo } from "../../src/videos";
describe("vídeos", () => {
  it("usa o player sem cookies e com autoplay", () => {
    const u = urlDoVideo("o-4Y0d-lq50");
    expect(u.startsWith("https://www.youtube-nocookie.com/embed/o-4Y0d-lq50?")).toBe(true);
    expect(u).toContain("autoplay=1");
  });
});

import { ehNovoGesto } from "../../src/passos";
describe("gestos da roda", () => {
  it("conta cada pulso da roda do mouse como gesto novo", () => {
    expect(ehNovoGesto(70, 100, 100)).toBe(true);
  });
  it("ignora a inércia do trackpad, que vem perdendo força", () => {
    expect(ehNovoGesto(16, 30, 34)).toBe(false);
    expect(ehNovoGesto(16, 8, 9)).toBe(false);
    expect(ehNovoGesto(16, 44, 44)).toBe(false);
  });
  it("aceita um gesto novo depois de uma pausa ou quando a força volta a subir", () => {
    expect(ehNovoGesto(300, 5, 20)).toBe(true);
    expect(ehNovoGesto(16, 40, 10)).toBe(true);
  });
});

import { arrasteConclui } from "../../src/passos";
describe("deslizar no celular", () => {
  it("completa a frase com arraste longo ou deslize rápido", () => {
    expect(arrasteConclui(120, 660, 600)).toBe(true);
    expect(arrasteConclui(-60, 660, 80)).toBe(true);
  });
  it("volta para a frase atual com arraste curto e lento", () => {
    expect(arrasteConclui(40, 660, 500)).toBe(false);
    expect(arrasteConclui(10, 660, 10)).toBe(false);
  });
});
