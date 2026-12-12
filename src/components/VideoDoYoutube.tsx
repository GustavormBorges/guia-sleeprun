"use client";

import { useState } from "react";

/**
 * Vídeo do YouTube que só carrega o player depois do clique (mais leve e sem rastreio
 * até a pessoa querer assistir). Usa youtube.com/embed: o domínio youtube-nocookie deixava o player
 * preto em alguns navegadores e o YouTube exige o Referer (referrerPolicy) para tocar.
 */
export function VideoDoYoutube({ id, titulo }: { id: string; titulo: string }) {
  const [tocando, setTocando] = useState(false);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-borda bg-card">
      {tocando ? (
        <iframe
          src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={titulo}
          allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setTocando(true)}
          className="group absolute inset-0 flex items-center justify-center"
          aria-label={`Assistir: ${titulo}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- miniatura externa do YouTube */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-70 transition-opacity group-hover:opacity-90"
          />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-destaque text-sobre-destaque shadow-lg">
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
              <path d="M8 5v14l11-7z" fill="currentColor" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
