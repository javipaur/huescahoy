#!/usr/bin/env node
/**
 * Render del reel vertical (1080×1920, 30 fps, 15–20 s) de las Jornadas
 * Gastronómicas de Huesca. Fuentes 100 % locales, paleta cerrada del spec,
 * voz SAPI Helena y pulso original sintetizado con ffmpeg. Sin red, sin
 * música de terceros y sin publicación automática.
 *
 * La duración y los retardos de la locución se calculan midiendo los WAV
 * generados: las tres líneas van encadenadas con silencio entre ellas para
 * que ninguna voz se pise con la siguiente.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  PALETA,
  TAMANO_REEL,
  cssBase,
  escapeHtml,
  estrellaSvg,
  htmlAPng,
} from "./jornadas-render-lib.mjs";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SALIDA = join(RAIZ, "output", "reel");
const ESCENAS = join(SALIDA, "escenas");
const TTS = join(SALIDA, ".tts");
const DATOS = JSON.parse(readFileSync(join(RAIZ, "data", "jornadas.json"), "utf8"));

/** Velocidad de Helena: a rate 0 las tres líneas suman >20 s y no caben con pausas. */
const RATE = 2;
/** Silencio antes de la primera voz, entre líneas y después de la última. */
const CABECERA = 0.35;
const HUECO = 0.55;
const COLA = 0.45;
const TRANSICION = 0.4;
const HITOS = [2, 5, 8, 11, 14];
const NBSP = "\u00a0";

const segundos = (n) => n.toFixed(2).replace(".", ",");

/** El signo € nunca se separa del número: U+00A0 en el render. */
function euro(texto) {
  return String(texto).replace(/\s+(€)/g, `${NBSP}$1`);
}

function categoria(id) {
  const encontrada = DATOS.categorias.find((c) => c.id === id);
  if (!encontrada) throw new Error(`Falta la categoría ${id} en data/jornadas.json`);
  return encontrada;
}

function precioNumerico(texto) {
  const encontrado = String(texto).match(/(\d+(?:[.,]\d+)?)\s*€/);
  if (!encontrado) throw new Error(`Sin importe en "${texto}"`);
  return Number(encontrado[1].replace(",", "."));
}

function primerLiteral(texto) {
  const encontrado = String(texto).match(/(\d+(?:[.,]\d+)?)\s*€/);
  if (!encontrado) throw new Error(`Sin importe en "${texto}"`);
  return `${encontrado[1].replace(".", ",")} €`;
}

function preciosDe(cat) {
  return cat.items.flatMap((item) => [
    item.precio,
    ...(item.propuestas || []).map((p) => p.precio),
  ]);
}

const tapas = categoria("tapas");
const menus = categoria("menus");
const gala = categoria("gala");
const fechas = DATOS.general.fechas;

if (DATOS.meta.propuestas !== 38) {
  throw new Error(`El brief exige la cifra literal 38, el JSON dice ${DATOS.meta.propuestas}`);
}

const tapaMin = primerLiteral(tapas.items[0].precio);
const menuMin = primerLiteral(menus.items[0].propuestas[0].precio);
const galaMaxNumero = Math.max(...preciosDe(gala).filter(Boolean).map(precioNumerico));
const galaMax = `${String(galaMaxNumero).replace(".", ",")} €`;
if (tapaMin !== "2,70 €" || menuMin !== "19 €" || galaMax !== "85 €") {
  throw new Error(`Precios del reel fuera del brief: ${tapaMin} / ${menuMin} / ${galaMax}`);
}

const cssReel = `
.slide--reel { padding: 150px 88px 190px; justify-content: center; }
.slide--reel .contenido { justify-content: center; }
.eyebrow { font-size: 30px; letter-spacing: 0.16em; }
.reel-titulo { font-size: 112px; line-height: 1.02; margin-top: 22px; }
.reel-titulo--corto { font-size: 92px; }
.reel-sub { font-size: 40px; font-weight: 700; line-height: 1.2; margin-top: 26px; }
.reel-precio { font-size: 70px; font-weight: 700; line-height: 1.1; margin-top: 34px; color: var(--color-gold); white-space: nowrap; }
.slide--reel:not(.slide--dark):not(.slide--green) .reel-precio { color: var(--color-green-deep); }
.reel-fecha { font-size: 36px; font-weight: 700; margin-top: 26px; color: var(--color-gold); }
.slide--reel:not(.slide--dark):not(.slide--green) .reel-fecha { color: var(--color-green-deep); }
.reel-lista { display: flex; flex-direction: column; gap: 16px; margin-top: 40px; }
.reel-fila { padding: 18px 22px; border-left: 7px solid var(--color-green); border-radius: 14px; background: rgba(255,255,255,0.68); }
.slide--dark .reel-fila, .slide--green .reel-fila { border-left-color: var(--color-gold); background: rgba(167,232,196,0.10); }
.reel-fila-local { font-size: 34px; font-weight: 700; line-height: 1.1; }
.reel-fila-propuesta { font-size: 30px; line-height: 1.15; margin-top: 3px; }
.reel-fila-precio { font-size: 32px; font-weight: 700; color: var(--color-green-deep); margin-top: 6px; white-space: nowrap; }
.slide--dark .reel-fila-precio, .slide--green .reel-fila-precio { color: var(--color-gold); }
.reel-pie { position: absolute; left: 88px; right: 88px; bottom: 110px; font-size: 28px; color: var(--color-muted); }
.slide--dark .reel-pie, .slide--green .reel-pie { color: var(--color-gold); }
.reel-estrella { line-height: 0; margin-top: 30px; }
.pin { font-family: "Segoe UI Emoji", "Apple Color Emoji", "DM Sans", sans-serif; }
`;

function pagina(titulo, clase, contenido) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${escapeHtml(titulo)}</title>
<style>${cssBase()}
${cssReel}</style>
</head>
<body>
<div class="slide slide--reel ${clase}">
<div class="contenido">${contenido}</div>
</div>
</body>
</html>`;
}

function fila(item) {
  const propuesta = (item.propuestas || [])[0];
  if (!propuesta) return "";
  return `<div class="reel-fila"><div class="reel-fila-local">${escapeHtml(item.local)}</div><div class="reel-fila-propuesta">${escapeHtml(propuesta.nombre)}</div><div class="reel-fila-precio">${euro(primerLiteral(propuesta.precio))}</div></div>`;
}

function lista(items) {
  return `<div class="reel-lista">${items.map(fila).join("")}</div>`;
}

function escenas() {
  const [primeraFecha, segundaFecha] = fechas.split("–").map((parte) => parte.trim());
  return [
    {
      archivo: "escena-01-gancho.png",
      clase: "slide--dark",
      html: pagina(
        "Gancho — 29 sitios, 38 platos",
        "slide--dark",
        `<div class="eyebrow">Huesca capital · 2026</div>
<div class="reel-estrella">${estrellaSvg(PALETA.dorado, 84)}</div>
<h1 class="reel-titulo">29 sitios.<br>38 platos.</h1>
<div class="reel-precio">Tapas desde ${euro(tapaMin)}</div>
<div class="reel-fecha">${escapeHtml(fechas)}</div>
<div class="reel-pie">@huesca.hoy</div>`,
      ),
    },
    {
      archivo: "escena-02-tapas.png",
      clase: "",
      html: pagina(
        `Tapas — desde ${tapaMin}`,
        "",
        `<div class="eyebrow">Tapas · ${tapas.items.length} locales</div>
<h2 class="reel-titulo reel-titulo--corto">Desde ${euro(tapaMin)}</h2>
${lista(tapas.items.slice(0, 3))}
<div class="reel-pie">Jornadas Gastronómicas · Huesca capital</div>`,
      ),
    },
    {
      archivo: "escena-03-menus.png",
      clase: "slide--green",
      html: pagina(
        `Menús — desde ${menuMin}`,
        "slide--green",
        `<div class="eyebrow">Menús · hasta ${euro("35 €")}</div>
<h2 class="reel-titulo reel-titulo--corto">Desde ${euro(menuMin)}</h2>
${lista([menus.items[0], menus.items[1], menus.items[4]])}
<div class="reel-pie">${menus.items.length} locales · reservas en cada local</div>`,
      ),
    },
    {
      archivo: "escena-04-gala.png",
      clase: "slide--dark",
      html: pagina(
        `Menús de gala — hasta ${galaMax}`,
        "slide--dark",
        `<div class="eyebrow">Menús de gala · ${gala.items.length} locales</div>
<h2 class="reel-titulo reel-titulo--corto">Hasta ${euro(galaMax)}</h2>
<div class="reel-estrella">${estrellaSvg(PALETA.dorado, 84)}</div>
${lista([gala.items[0], gala.items[1], gala.items[4]])}
<div class="reel-pie">Coincide con la gala de la Guía Michelin</div>`,
      ),
    },
    {
      archivo: "escena-05-fechas.png",
      clase: "",
      html: pagina(
        "Fechas — Huesca capital",
        "",
        `<div class="eyebrow">Huesca capital · 2026</div>
<h1 class="reel-titulo reel-titulo--corto">${escapeHtml(primeraFecha)}<br>– ${escapeHtml(segundaFecha)}</h1>
<div class="reel-sub">Coincide con la gala de la Guía Michelin</div>
<div class="reel-estrella">${estrellaSvg(PALETA.verdeProfundo, 84)}</div>
<div class="reel-pie">Reservas y alergias: preguntar en cada local</div>`,
      ),
    },
    {
      archivo: "escena-06-cta.png",
      clase: "slide--dark",
      html: pagina(
        "CTA — guarda y etiqueta",
        "slide--dark",
        `<div class="eyebrow">@huesca.hoy</div>
<h1 class="reel-titulo">GUARDA<br>ESTA GUÍA <span class="pin">📌</span></h1>
<h2 class="reel-sub">y etiqueta con quién vas</h2>
<div class="reel-fecha">${escapeHtml(fechas)}</div>
<div class="reel-pie">Guarda esta guía · compártela con quién vas</div>`,
      ),
    },
  ];
}

function localizarFfmpeg() {
  const candidatos = [process.env.FFMPEG_PATH];
  try {
    const require = createRequire(import.meta.url);
    const modulo = require("ffmpeg-static");
    candidatos.push(typeof modulo === "string" ? modulo : null);
  } catch {
    // ffmpeg-static vive en el entorno temporal, no en las dependencias del repo.
  }
  const temp = process.env.TEMP || process.env.TMP || "";
  if (temp) {
    candidatos.push(join(temp, "opencode", "ffmpeg-temp", "node_modules", "ffmpeg-static", "ffmpeg.exe"));
  }
  const encontrado = candidatos.find((ruta) => ruta && existsSync(ruta));
  if (!encontrado) throw new Error("No se encontró ffmpeg (PATH / ffmpeg-static / %TEMP%\\opencode\\ffmpeg-temp)");
  return encontrado;
}

function ejecutar(comando, args, etiqueta) {
  const resultado = spawnSync(comando, args, {
    encoding: "utf8",
    windowsHide: true,
    maxBuffer: 64 * 1024 * 1024,
  });
  if (resultado.status !== 0) {
    const cola = String(resultado.stderr || "")
      .split(/\r?\n/)
      .filter(Boolean)
      .slice(-30)
      .join("\n");
    throw new Error(`${etiqueta}: ffmpeg devolvió ${resultado.status}\n${cola}`);
  }
  return resultado;
}

function sintetizarVoz() {
  mkdirSync(TTS, { recursive: true });
  const lineas = [
    "29 sitios. 38 platos. Tapas desde 2,70 euros.",
    "Tapas, menús desde 19 euros, gala hasta 85 euros. Del jueves 26 de noviembre al martes 1 de diciembre de 2026.",
    "Guarda esta guía y etiqueta con quién vas.",
  ];
  const args = [
    "-NoProfile",
    "-ExecutionPolicy",
    "Bypass",
    "-File",
    join(RAIZ, "scripts", "tts-helena.ps1"),
    "-Text",
    lineas.join("|||"),
    "-OutputDir",
    TTS,
    "-VoiceName",
    "Microsoft Helena Desktop",
    "-Rate",
    String(RATE),
  ];
  const resultado = spawnSync("powershell.exe", args, {
    encoding: "utf8",
    windowsHide: true,
  });
  if (resultado.status !== 0) {
    throw new Error(`TTS Helena falló (${resultado.status}):\n${resultado.stderr || resultado.stdout}`);
  }
  const wavs = [1, 2, 3].map((n) => join(TTS, `voz-${String(n).padStart(2, "0")}.wav`));
  for (const wav of wavs) {
    if (!existsSync(wav)) throw new Error(`Falta el WAV de voz: ${wav}`);
  }
  return { lineas, wavs };
}

/** Duración exacta de un WAV PCM leyendo sus chunks RIFF, sin depender de ffprobe. */
function duracionWav(ruta) {
  const bytes = readFileSync(ruta);
  if (bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error(`WAV no válido: ${ruta}`);
  }
  let formato = null;
  let datos = 0;
  for (let pos = 12; pos + 8 <= bytes.length; ) {
    const id = bytes.toString("ascii", pos, pos + 4);
    const tamano = bytes.readUInt32LE(pos + 4);
    const inicio = pos + 8;
    if (id === "fmt " && tamano >= 16) {
      formato = {
        canales: bytes.readUInt16LE(inicio + 2),
        frecuencia: bytes.readUInt32LE(inicio + 4),
        bits: bytes.readUInt16LE(inicio + 14),
      };
    } else if (id === "data") {
      datos = tamano;
    }
    pos = inicio + tamano + (tamano % 2);
  }
  if (!formato || !datos) throw new Error(`WAV sin fmt/data: ${ruta}`);
  const porSegundo = formato.frecuencia * formato.canales * (formato.bits / 8);
  if (!Number.isFinite(porSegundo) || porSegundo <= 0) {
    throw new Error(`Formato de WAV no soportado: ${ruta}`);
  }
  return datos / porSegundo;
}

/**
 * Coloca cada locución justo cuando termina la anterior más HUECO de silencio.
 * La duración del vídeo se deriva de ahí: con retardos fijos, la voz real
 * (mucho más larga que el hueco asignado) se solapaba con la siguiente.
 */
function lineaTiempo(wavs) {
  const duraciones = wavs.map(duracionWav);
  const offsets = [];
  let t = CABECERA;
  for (const duracion of duraciones) {
    offsets.push(t);
    t += duracion + HUECO;
  }
  const duracion = Math.ceil((t - HUECO + COLA) * 2) / 2;
  if (duracion < 15 || duracion > 20) {
    throw new Error(
      `La locución ocupa ${segundos(duracion)} s; el reel debe quedar entre 15 y 20 s (rate ${RATE})`,
    );
  }
  return { offsets, duraciones, duracion };
}

function escribirGuion(lineasVoz, offsets, duraciones, duracion) {
  const pasos = DATOS.reel.pasos;
  if (pasos.length !== lineasVoz.length || offsets.length !== lineasVoz.length) {
    throw new Error("El número de pasos del brief no coincide con las líneas de voz");
  }
  const filas = pasos
    .map(
      (paso, i) =>
        `| ${segundos(offsets[i])}–${segundos(offsets[i] + duraciones[i])} s | ${paso.texto} | ${lineasVoz[i]} |`,
    )
    .join("\n");
  const texto = `# Guion del reel — Jornadas Gastronómicas de Huesca (2026)

Vertical 1080×1920 · 30 fps · ${segundos(duracion)} s · voz Microsoft Helena Desktop (SAPI 5, rate ${RATE}) ·
pulso rítmico original sintetizado con ffmpeg (\`sine\` + \`aecho\`), sin pistas de terceros.

| Tiempo real de locución | Subtítulo (literal del brief) | Locución (Helena) |
|---|---|---|
${filas}

Fechas en pantalla: ${fechas}.
Cifras: ${DATOS.meta.locales} sitios · ${DATOS.meta.propuestas} platos · ${DATOS.meta.dias} días.
Tapas desde ${tapaMin} · menús desde ${menuMin} · gala hasta ${galaMax}.

Notas de render:
- La locución se mide de los WAV generados y se encadena con ${segundos(HUECO)} s de silencio
  entre líneas (${segundos(CABECERA)} s de entrada y ${segundos(COLA)} s de salida).
  Antes los retardos eran fijos (0/2/14 s) y la primera línea se solapaba con la segunda.
- Los momentos originales del brief (0–2, 2–14 y 14–18 s) siguen en \`data/jornadas.json\`;
  la tabla de arriba muestra el tiempo real de audio, no el del guion editorial.
- Los subtítulos se hornean como overlays de texto en seis escenas PNG generadas desde HTML
  con las fuentes locales DM Serif Display / DM Sans y la paleta exacta del spec.
- \`€\` pegado mediante U+00A0 en el render; este guion conserva el literal del JSON.
- El pulse se sintetiza en el momento del render: no se usa música ni audio de terceros.
- Corralaza, si aparece en la guía, se muestra como \`por confirmar\`.
- Publicación manual: el usuario revisa y publica; este render no publica nada.
`;
  writeFileSync(join(SALIDA, "guion.md"), texto, "utf8");
}

async function main() {
  mkdirSync(SALIDA, { recursive: true });
  mkdirSync(ESCENAS, { recursive: true });

  const escenaPaths = [];
  for (const escena of escenas()) {
    escenaPaths.push(await htmlAPng(escena.html, join(ESCENAS, escena.archivo), TAMANO_REEL));
  }
  console.log(`escenas: ${escenaPaths.length} PNG ${TAMANO_REEL.width}×${TAMANO_REEL.height}`);

  const { lineas, wavs } = sintetizarVoz();
  const { offsets, duraciones, duracion } = lineaTiempo(wavs);
  console.log(`voz: Microsoft Helena Desktop (${wavs.length} fragmentos, rate ${RATE})`);
  console.log(
    `locución: ${offsets.map((o, i) => `${segundos(o)}–${segundos(o + duraciones[i])} s`).join(" · ")} · total ${segundos(duracion)} s`,
  );
  escribirGuion(lineas, offsets, duraciones, duracion);

  const ffmpeg = localizarFfmpeg();
  const args = ["-hide_banner", "-loglevel", "error", "-y"];

  const longitudes = [
    HITOS[0] + TRANSICION / 2,
    ...HITOS.slice(0, -1).map((hito, i) => HITOS[i + 1] - hito + TRANSICION),
    duracion - HITOS[HITOS.length - 1] + TRANSICION / 2,
  ];
  for (let i = 0; i < escenaPaths.length; i++) {
    args.push("-loop", "1", "-framerate", "30", "-t", String(longitudes[i]), "-i", escenaPaths[i]);
  }
  for (const wav of wavs) args.push("-i", wav);
  args.push(
    "-f", "lavfi", "-t", String(duracion), "-i", "sine=frequency=110:sample_rate=44100",
    "-f", "lavfi", "-t", String(duracion), "-i", "sine=frequency=220:sample_rate=44100",
  );

  const filtros = longitudes.map((_, i) => {
    const cuadros = Math.round(longitudes[i] * 30);
    return `[${i}:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,zoompan=z='min(1+0.0008*on,1.07)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,trim=end_frame=${cuadros},setsar=1,format=yuv420p[v${i}]`;
  });
  let anterior = "v0";
  const puntosVideo = HITOS.map((hito) => hito - TRANSICION / 2);
  puntosVideo.forEach((offset, i) => {
    const salida = i === puntosVideo.length - 1 ? "video" : `x${i + 1}`;
    filtros.push(
      `[${anterior}][v${i + 1}]xfade=transition=fade:duration=${TRANSICION}:offset=${offset}[${salida}]`,
    );
    anterior = salida;
  });
  filtros.push(
    `[6:a]aresample=44100,aformat=channel_layouts=mono,adelay=${Math.round(offsets[0] * 1000)}[a0]`,
    `[7:a]aresample=44100,aformat=channel_layouts=mono,adelay=${Math.round(offsets[1] * 1000)}[a1]`,
    `[8:a]aresample=44100,aformat=channel_layouts=mono,adelay=${Math.round(offsets[2] * 1000)}[a2]`,
    "[9:a]volume=0.09[t1]",
    "[10:a]volume=0.035[t2]",
    "[t1][t2]amix=inputs=2:duration=longest:normalize=0,aecho=0.8:0.85:120|240|360:0.35|0.22|0.12,tremolo=f=2.4:d=0.8,lowpass=f=900,volume=0.55[pulse]",
    `[a0][a1][a2][pulse]amix=inputs=4:duration=longest:normalize=0,alimiter=limit=0.94,apad,atrim=duration=${duracion},aformat=sample_rates=44100:channel_layouts=stereo[audio]`,
  );

  args.push(
    "-filter_complex",
    filtros.join(";"),
    "-map", "[video]",
    "-map", "[audio]",
    "-c:v", "libx264",
    "-preset", "medium",
    "-crf", "20",
    "-pix_fmt", "yuv420p",
    "-r", "30",
    "-c:a", "aac",
    "-b:a", "128k",
    "-t", String(duracion),
    "-movflags", "+faststart",
    join(SALIDA, "reel.mp4"),
  );
  ejecutar(ffmpeg, args, "composición del reel");
  console.log(`vídeo: ${join(SALIDA, "reel.mp4")}`);

  const vozArgs = ["-hide_banner", "-loglevel", "error", "-y"];
  for (const wav of wavs) vozArgs.push("-i", wav);
  vozArgs.push(
    "-filter_complex",
    [
      `[0:a]aresample=22050,aformat=channel_layouts=mono,adelay=${Math.round(offsets[0] * 1000)}[a0]`,
      `[1:a]aresample=22050,aformat=channel_layouts=mono,adelay=${Math.round(offsets[1] * 1000)}[a1]`,
      `[2:a]aresample=22050,aformat=channel_layouts=mono,adelay=${Math.round(offsets[2] * 1000)}[a2]`,
      `[a0][a1][a2]amix=inputs=3:duration=longest:normalize=0,apad,atrim=duration=${duracion}[a]`,
    ].join(";"),
    "-map", "[a]",
    "-c:a", "pcm_s16le",
    join(SALIDA, "voz.wav"),
  );
  ejecutar(ffmpeg, vozArgs, "mezcla de voz");
  console.log(`voz: ${join(SALIDA, "voz.wav")}`);

  rmSync(TTS, { recursive: true, force: true });
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
