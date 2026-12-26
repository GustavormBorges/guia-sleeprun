"use client";

import { useState } from "react";
import { preconnect } from "react-dom";

/**
 * Vídeo do YouTube que só carrega o player depois do clique (mais leve e sem rastreio
 * até a pessoa querer assistir). Usa youtube.com/embed: o domínio youtube-nocookie deixava o player
 * preto em alguns navegadores e o YouTube exige o Referer (referrerPolicy) para tocar. Sem autoplay=1:
 * com ele o player ficava preto (conferido no navegador); a pessoa toca no play do próprio YouTube.
 * `inicio` é o segundo em que o vídeo abre (para vídeos que só começam a partida depois de uma introdução).
 */
export function VideoDoYoutube({ id, titulo, inicio = 0 }: { id: string; titulo: string; inicio?: number }) {
  const [tocando, setTocando] = useState(false);
  // Abre a conexão com o servidor das miniaturas cedo (a miniatura é o maior elemento da página).
  preconnect("https://i.ytimg.com");
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded border border-borda bg-card">
      {tocando ? (
        <iframe
          src={`https://www.youtube.com/embed/${id}?rel=0&playsinline=1${inicio > 0 ? `&start=${inicio}` : ""}`}
          title={titulo}
          allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          data-video
          onClick={() => setTocando(true)}
          className="group absolute inset-0 flex items-center justify-center rounded focus-visible:-outline-offset-4"
          aria-label={`Assistir: ${titulo}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- miniatura externa do YouTube */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            // É o maior elemento do topo do episódio: carrega já, com prioridade.
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover opacity-70 transition-opacity group-hover:opacity-90"
          />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-sm bg-destaque text-sobre-destaque transition-transform duration-300 group-hover:scale-110">
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
              <path d="M8 5v14l11-7z" fill="currentColor" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
