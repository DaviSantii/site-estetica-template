export const WHATSAPP = "5500000000000";

export function whatsappLink(mensagem: string): string {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
}

export function ligarWhatsapp(root: ParentNode = document) {
  for (const a of root.querySelectorAll<HTMLAnchorElement>("a[data-wa]")) {
    a.href = whatsappLink(a.dataset.wa || "Olá! Vim pelo site e quero agendar uma avaliação.");
    a.target = "_blank";
    a.rel = "noopener";
  }
}
