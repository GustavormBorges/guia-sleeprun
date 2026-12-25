export type Ordem = "data" | "rating" | "precisao";
export type Sentido = "crescente" | "decrescente";

export const ESTILO_CONTROLE = "min-h-11 w-full rounded-sm border border-suave/60 bg-card px-3 py-2 focus:border-destaque";

export function Campo({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <label className="block font-mono text-xs tracking-widest text-suave uppercase">
      {rotulo}
      <div className="mt-1.5 font-sans text-sm tracking-normal text-foreground normal-case">{children}</div>
    </label>
  );
}

/** O botão "Limpar filtros" some ao ser usado: o foco volta para a busca. No celular não, para não abrir o teclado. */
export function focarNaBusca() {
  setTimeout(() => {
    if (document.activeElement !== document.body || !matchMedia("(hover: hover)").matches) return;
    document.querySelector<HTMLInputElement>("main input[type=search]")?.focus({ preventScroll: true });
  });
}

/** Ao trocar o critério, o sentido volta ao mais comum: data do mais antigo ao mais novo; ratings do maior ao menor. */
export function sentidoPadrao(ordem: Ordem): Sentido {
  return ordem === "data" ? "crescente" : "decrescente";
}

type SeletorProps = {
  ordem: Ordem;
  sentido: Sentido;
  rotuloDaData: string;
  aoMudarOrdem: (ordem: Ordem) => void;
  aoMudarSentido: (sentido: Sentido) => void;
};

/** Dois campos: "Ordenar por" e "Sentido" (crescente ou decrescente). */
export function SeletorDeOrdem({ ordem, sentido, rotuloDaData, aoMudarOrdem, aoMudarSentido }: SeletorProps) {
  return (
    <>
      <Campo rotulo="Ordenar por">
        <select
          value={ordem}
          onChange={(e) => aoMudarOrdem(e.target.value as Ordem)}
          className={ESTILO_CONTROLE}
        >
          <option value="data">{rotuloDaData}</option>
          <option value="rating">Rating do Krikor</option>
          <option value="precisao">Precisão do Krikor</option>
        </select>
      </Campo>
      <Campo rotulo="Sentido">
        <select
          value={sentido}
          onChange={(e) => aoMudarSentido(e.target.value as Sentido)}
          className={ESTILO_CONTROLE}
        >
          <option value="crescente">Crescente</option>
          <option value="decrescente">Decrescente</option>
        </select>
      </Campo>
    </>
  );
}
