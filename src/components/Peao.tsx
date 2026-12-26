/** O desenho do peão, um só para o logo e para os botões (caixa de 24 x 24). */
export function DesenhoDoPeao() {
  return (
    <>
      <circle cx="12" cy="5.2" r="3.6" />
      <path d="M8.6 9.6h6.8l-1.3 2.2c1.6 1.9 2.4 4.2 2.6 6.6H7.3c.2-2.4 1-4.7 2.6-6.6z" />
      <rect x="5.5" y="19.2" width="13" height="3.3" rx="1" />
    </>
  );
}

/**
 * O peão de tudo que abre e fecha no site: em pé fechado, inclinado aberto.
 * Quem diz o estado ao leitor de tela é o `aria-expanded` do botão. Num `<details className="group/recolhido">`
 * não passe `aberto`: o peão acompanha o `open`.
 */
export function Peao({ aberto }: { aberto?: boolean }) {
  return (
    <svg
      viewBox="5.5 1.5 13 21"
      aria-hidden="true"
      fill="currentColor"
      className={`inline-block h-[1.1em] w-[0.836em] origin-[50%_75%] align-[-0.15em] transition-transform motion-reduce:transition-none group-open/recolhido:rotate-30 ${aberto ? "rotate-30" : ""}`}
    >
      <DesenhoDoPeao />
    </svg>
  );
}
