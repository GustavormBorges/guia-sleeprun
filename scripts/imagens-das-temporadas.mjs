// Desenha public/og/temporada-N.VERSAO.png com os números atuais, pelo Chrome sem janela.
//
// Uso: pnpm build && node scripts/imagens-das-temporadas.mjs <versão> [caminho do Chrome]
// Troque a versão também em `imagemDaTemporada` (src/lib/enderecos.ts): com o nome antigo, a rede social
// continuaria mostrando a imagem guardada. Os números vêm das páginas geradas em `out/`.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [versao, chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe"] = process.argv.slice(2);
if (!/^v\d+$/.test(versao ?? "")) throw new Error("Uso: node scripts/imagens-das-temporadas.mjs v2 [chrome]");

const css = readdirSync("out/_next/static", { recursive: true, encoding: "utf-8" }).filter((f) => f.endsWith(".css"));
const fontes = css.map((f) => readFileSync(path.join("out/_next/static", f), "utf-8")).join("\n").match(/@font-face\s*{[^}]*}/g) ?? [];
const pasta = mkdtempSync(path.join(tmpdir(), "og-"));
const midia = pathToFileURL(path.resolve("out/_next/static/media")).href;
const estiloDasFontes = fontes.join("\n").replace(/url\([^)]*\/media\/([^)"']+)["']?\)/g, `url("${midia}/$1")`);

/** O texto de um `<dd>` da capa, sem as marcas. */
function valor(html, rotulo) {
  const m = new RegExp(`<dt[^>]*>${rotulo}</dt><dd[^>]*>(.*?)</dd>`, "s").exec(html);
  if (!m) throw new Error(`Capa sem "${rotulo}"`);
  return m[1].replace(/<div.*$/s, "").replace(/<!--.*?-->|<[^>]+>/gs, "").trim();
}

for (let n = 1; n <= 7; n++) {
  const html = readFileSync(`out/temporada/${n}/index.html`, "utf-8").replace(/<!-- -->/g, "");
  const datas = /(\d+\/\d+\/\d{4}) a (\d+\/\d+\/\d{4})/.exec(html);
  const rating = /De (\d+) a (\d+)\./.exec(html);
  const dados = [
    ["Tempo de vídeo", valor(html, "Tempo de vídeo")],
    ["Partidas", valor(html, "Partidas")],
    ["Placar", valor(html, "Placar")],
  ];
  const pagina = `<!doctype html><meta charset="utf-8"><style>${estiloDasFontes}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#0b1b32;color:#f3eedf;padding:44px 56px;position:relative;overflow:hidden}
.m{font-family:"Special Elite"} .d{font-family:"Playfair Display";font-weight:900;font-variant-numeric:lining-nums}
.topo{display:flex;justify-content:space-between;border-top:4px solid #cfcbbf;border-bottom:1px solid #cfcbbf;height:38px;align-items:center;font-size:18px;letter-spacing:.1em;color:#a3b1c8;text-transform:uppercase}
.t{position:absolute;left:56px;top:28px;font-size:300px;letter-spacing:-.01em}
.r{position:absolute;left:474px;top:129px;height:210px;border-left:1px solid #1f3a62;padding-left:41px;padding-top:32px;font-size:92px;line-height:.92;text-transform:uppercase;width:640px}
dl{position:absolute;left:56px;right:56px;top:490px;display:grid;grid-template-columns:repeat(3,1fr);border-top:5px double #1f3a62;border-bottom:5px double #1f3a62;height:96px}
dl div{padding:16px 18px;border-right:1px solid #1f3a62}dl div:last-child{border:0}
dt{font-size:15px;letter-spacing:.1em;color:#a3b1c8;text-transform:uppercase}dd{margin-top:2px;font-size:35px;white-space:nowrap}
</style><div class="topo m"><span>Guia SleepReRun · Edição nº ${n}</span><span>${datas[1]} a ${datas[2]}</span></div>
<div class="t d">T${n}</div><div class="r d">De ${rating[1]} a ${rating[2]}.</div>
<dl class="m">${dados.map(([r, v], i) => `<div><dt>${r}</dt><dd${i === 0 ? ' style="color:#d4af37"' : ""}>${v}</dd></div>`).join("")}</dl>`;
  const arquivo = path.join(pasta, `t${n}.html`);
  writeFileSync(arquivo, pagina);
  const destino = path.resolve(`public/og/temporada-${n}.${versao}.png`);
  execFileSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--virtual-time-budget=3000", `--user-data-dir=${pasta}/perfil`, "--window-size=1200,630", `--screenshot=${destino}`, pathToFileURL(arquivo).href], { stdio: "ignore" });
  console.log(path.relative(process.cwd(), destino), `${datas[1]} a ${datas[2]}, ${rating[1]} a ${rating[2]},`, dados.map((d) => d[1]).join(", "));
}
rmSync(pasta, { recursive: true, force: true });
