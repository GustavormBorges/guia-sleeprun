import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { FAMILIAS } from "./aberturas";

it("toda abertura tem imagem de compartilhamento", () => {
  expect(FAMILIAS.filter((f) => !existsSync(`public/og/abertura-${f.slug}.png`)).map((f) => f.slug)).toEqual([]);
});
