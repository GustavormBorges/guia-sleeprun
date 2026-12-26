import { afterEach, expect, it, vi } from "vitest";

const enviar = vi.fn((_url: string) => true);

async function comCodigo(codigo: string | undefined, navegador: object = {}) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_GOATCOUNTER", codigo);
  vi.stubGlobal("navigator", { ...navegador, sendBeacon: enviar });
  return import("./medicao");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  enviar.mockClear();
});

it.each([undefined, "", "https://site.com/x"])("sem um código válido (%s), nada é enviado", async (codigo) => {
  const { medir, medicaoLigada } = await comCodigo(codigo);
  medir("/aberturas/");
  expect(medicaoLigada).toBe(false);
  expect(enviar).not.toHaveBeenCalled();
});

it.each([{ doNotTrack: "1" }, { globalPrivacyControl: true }, { webdriver: true }])("respeita quem pede para não ser medido: %o", async (navegador) => {
  (await comCodigo("guia", navegador)).medir("/");
  expect(enviar).not.toHaveBeenCalled();
});

it("envia só o nome da página ou da ação", async () => {
  const { medir } = await comCodigo("guia");
  medir("/aberturas/siciliana/");
  medir("video em /aberturas/siciliana/");
  const [pagina, acao] = enviar.mock.calls;
  expect(pagina[0]).toMatch(/^https:\/\/guia\.goatcounter\.com\/count\?p=%2Faberturas%2Fsiciliana%2F&rnd=\d+$/);
  expect(acao[0]).toMatch(/\?p=video%20em%20%2Faberturas%2Fsiciliana%2F&e=true&rnd=\d+$/);
});
