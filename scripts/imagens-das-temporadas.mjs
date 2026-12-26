// Desenha a imagem de compartilhamento da home e a de cada temporada com os números atuais, pelo Chrome sem janela.
//
// Uso: pnpm build && node scripts/imagens-das-temporadas.mjs [caminho do Chrome]
// Só redesenha a imagem cujos números mudaram, e anota o que desenhou em dados/numeros-das-imagens.json.
// Os números vêm das páginas geradas em `out/`. O nome do arquivo de cada temporada vem da própria página:
// para trocar a versão, mude `imagemDaTemporada` (src/lib/enderecos.ts) e gere o build antes.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe"] = process.argv.slice(2);
const REGISTRO = "dados/numeros-das-imagens.json";
const desenhado = existsSync(REGISTRO) ? JSON.parse(readFileSync(REGISTRO, "utf-8")) : {};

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

function fotografar(nome, pagina, destino) {
  const arquivo = path.join(pasta, `${nome}.html`);
  writeFileSync(arquivo, pagina);
  execFileSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--virtual-time-budget=3000", `--user-data-dir=${pasta}/perfil`, "--window-size=1200,630", `--screenshot=${path.resolve(destino)}`, pathToFileURL(arquivo).href], { stdio: "ignore" });
}

const inicio = readFileSync("out/index.html", "utf-8").replace(/<!-- -->/g, "");
const temporadas = readdirSync("out/temporada").filter((n) => /^\d+$/.test(n)).map(Number).sort((a, b) => a - b);
const [partidas, tempo, rating] = ["Partidas", "Vídeo", "Rating"].map((r) => valor(inicio, r));
const [de, ate] = rating.split("–");
const daHome = `${partidas} partidas em ${temporadas.length} temporadas, ${tempo} de vídeo, do rating ${de} ao ${ate}`;
if (desenhado.home !== daHome) {
  fotografar(
    "home",
    `<!doctype html><meta charset="utf-8"><style>${estiloDasFontes}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#0b1b32;color:#f3eedf;position:relative;overflow:hidden;font-family:"Special Elite"}
body>*{position:absolute}.s{font-size:20px;letter-spacing:.1em;text-transform:uppercase;color:#a3b1c8}
h1{left:72px;top:142px;font:900 136px/.88 "Playfair Display";text-transform:uppercase;letter-spacing:-.01em}
</style><p class="s" style="left:72px;top:60px">Guia não oficial, feito por fã</p><p class="s" style="right:72px;top:62px;color:#d4af37">Guia SleepReRun</p>
<h1>Sete<br>subidas.</h1>
<svg style="left:893px;top:155px" width="230" height="230" viewBox="0 0 230 230"><rect width="230" height="230" fill="#18335c"/><g fill="#f3eedf"><circle cx="115" cy="66" r="26"/><path d="M91 98h48l-10 16c12 14 18 30 20 48H81c2-18 8-34 20-48z"/><rect x="68" y="167" width="94" height="24" rx="6"/></g></svg>
<p class="s" style="left:72px;top:470px;font-size:18px">Tempo de vídeo</p><p style="left:72px;top:494px;font-size:62px;color:#f7c331">${tempo}</p>
<p class="s" style="right:72px;top:500px;font-size:18px">${partidas} partidas · ${temporadas.length} temporadas</p><p style="right:72px;top:530px;font-size:32px">${de} → ${ate}</p>`,
    "src/app/opengraph-image.png",
  );
  writeFileSync("src/app/opengraph-image.alt.txt", `Guia SleepReRun, não oficial: ${daHome}\n`);
  desenhado.home = daHome;
  console.log("home:", daHome);
}

for (const n of temporadas) {
  const html = readFileSync(`out/temporada/${n}/index.html`, "utf-8").replace(/<!-- -->/g, "");
  const datas = /entre (\d+\/\d+\/\d{4}) e (\d+\/\d+\/\d{4})/.exec(html);
  const rating = /De (\d+) a (\d+),/.exec(html);
  const dados = [
    ["Tempo de vídeo", valor(html, "Vídeo")],
    ["Partidas", valor(html, "Partidas")],
    ["Placar", valor(html, "Placar")],
  ];
  const numeros = `${datas[1]} a ${datas[2]}, de ${rating[1]} a ${rating[2]}, ${dados.map((d) => d[1]).join(", ")}`;
  if (desenhado[`T${n}`] === numeros) continue;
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
  const destino = /\/og\/(temporada-\d+\.v\d+\.png)/.exec(html);
  if (!destino) throw new Error(`A página da T${n} não diz qual é a imagem de compartilhamento`);
  fotografar(`t${n}`, pagina, `public/og/${destino[1]}`);
  desenhado[`T${n}`] = numeros;
  console.log(`T${n}:`, numeros);
}
writeFileSync(REGISTRO, JSON.stringify(desenhado, null, 1) + "\n");
rmSync(pasta, { recursive: true, force: true });
