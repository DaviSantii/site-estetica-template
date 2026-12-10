import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function splitWords(el: HTMLElement): HTMLElement[] {
  const words = (el.textContent ?? "").trim().split(/\s+/);
  el.textContent = "";
  return words.map((w, i) => {
    const span = document.createElement("span");
    span.className = "w";
    span.textContent = w;
    el.append(span);
    if (i < words.length - 1) el.append(" ");
    return span;
  });
}

export function initReveals(reduce: boolean) {
  if (reduce) return;

  for (const el of document.querySelectorAll<HTMLElement>("[data-words]")) {
    const words = splitWords(el);
    gsap.to(words, {
      opacity: 1,
      stagger: 0.08,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
    });
  }

  const cards = gsap.utils.toArray<HTMLElement>(".card");
  if (cards.length) {
    gsap.from(cards, {
      y: 40,
      opacity: 0,
      duration: 1,
      ease: "power3.out",
      stagger: 0.08,
      scrollTrigger: { trigger: ".cards", start: "top 80%" },
    });
  }

  for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]:not(.card)")) {
    gsap.from(el, {
      y: 32,
      opacity: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 82%" },
    });
  }

  for (const el of document.querySelectorAll<HTMLElement>(".passo")) {
    gsap.from(el, {
      y: 24,
      opacity: 0,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  }
}
