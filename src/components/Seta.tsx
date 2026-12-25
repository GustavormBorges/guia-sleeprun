/** A seta de tudo que abre e fecha no site; quem diz o estado ao leitor de tela é o `aria-expanded` do botão. */
export function Seta({ aberta }: { aberta: boolean }) {
  return (
    <span aria-hidden="true" className={`inline-block transition-transform motion-reduce:transition-none ${aberta ? "rotate-180" : ""}`}>
      ▾
    </span>
  );
}
