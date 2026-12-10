// endereço do player sem cookies de rastreamento, carregado só quando a pessoa clica
export function urlDoVideo(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1`;
}

export function ligarVideos(root: ParentNode = document) {
  const dialogo = root.querySelector<HTMLDialogElement>(".player");
  if (!dialogo) return;
  const tela = dialogo.querySelector<HTMLElement>(".player__tela")!;
  const fechar = () => dialogo.close();
  dialogo.addEventListener("close", () => (tela.innerHTML = ""));
  dialogo.querySelector(".player__fechar")!.addEventListener("click", fechar);
  // clique fora do vídeo fecha
  dialogo.addEventListener("click", (e) => e.target === dialogo && fechar());
  for (const b of root.querySelectorAll<HTMLButtonElement>("[data-video]")) {
    b.addEventListener("click", () => {
      if (!b.dataset.video) {
        const aviso = document.createElement("p");
        aviso.className = "player__vazio";
        aviso.textContent = "Espaço para um vídeo do YouTube da profissional.";
        tela.replaceChildren(aviso);
        dialogo.showModal();
        return;
      }
      const f = document.createElement("iframe");
      f.src = urlDoVideo(b.dataset.video!);
      f.title = b.querySelector(".video__titulo")?.textContent ?? "Vídeo";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      tela.replaceChildren(f);
      dialogo.showModal();
    });
  }
}
