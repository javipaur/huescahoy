import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Voz del prototipo: Helena a ritmo neutro y volumen suave, sin pulso ni música.
 * Genera los WAV por línea, mide su duración real y los ensambla con pausas
 * calculadas. Solo se ejecuta al cambiar el guion; el render no la regenera.
 */
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PROYECTO = resolve(ROOT, "../..");
const TTS_DIR = join(ROOT, "assets", "tts");
const SALIDA = join(ROOT, "assets", "voz.wav");
const TIMING = join(ROOT, "assets", "voz-timing.json");

const LINEAS = [
  "29 sitios. 38 platos. Tapas desde 2,70 euros.",
  "Coincide con la gala de la Guía Michelin: estrella LED en cada local. Menús desde 19 euros y de gala hasta 85.",
  "Cucurucho de foie en La Vermouterie. Gamba con bechamel en Café Bar Roma. Menú Autumnus en Mérida, 19 euros de lunes a viernes.",
  "Coca de longaniza en Café del Arte. Menú Gala Estrellas con bebida, 50 euros, en Martín Viejo. Menú Carmen de Lillas Pastia, 85 euros, sin bebida.",
  "Guarda esta guía y etiqueta con quién vas.",
];

const RATE = 0;
const VOLUME = 85;
const CABECERA = 0.4;
const HUECO = 0.65;
const COLA = 0.5;

/** Duración exacta de un WAV PCM leyendo chunks RIFF (sin depender de ffprobe). */
function duracionWav(ruta) {
  const bytes = readFileSync(ruta);
  if (bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error(`WAV no válido: ${ruta}`);
  }
  let canales = 0;
  let tasa = 0;
  let bits = 0;
  let datos = 0;
  for (let pos = 12; pos + 8 <= bytes.length; ) {
    const id = bytes.toString("ascii", pos, pos + 4);
    const size = bytes.readUInt32LE(pos + 4);
    const start = pos + 8;
    if (id === "fmt " && size >= 16) {
      canales = bytes.readUInt16LE(start + 2);
      tasa = bytes.readUInt32LE(start + 4);
      bits = bytes.readUInt16LE(start + 14);
    } else if (id === "data") {
      datos = size;
    }
    pos = start + size + (size % 2);
  }
  if (!canales || !tasa || !bits || !datos) throw new Error(`WAV sin fmt/data: ${ruta}`);
  return datos / (canales * (bits / 8) * tasa);
}

function ejecutar(comando, args) {
  const resultado = spawnSync(comando, args, { encoding: "utf8", windowsHide: true });
  if (resultado.status !== 0) {
    throw new Error(`${comando} falló (${resultado.status}):\n${resultado.stderr || resultado.stdout}`);
  }
  return resultado;
}

mkdirSync(TTS_DIR, { recursive: true });
ejecutar("powershell.exe", [
  "-NoProfile",
  "-ExecutionPolicy",
  "Bypass",
  "-File",
  join(PROYECTO, "scripts", "tts-helena.ps1"),
  "-Text",
  LINEAS.join("|||"),
  "-OutputDir",
  TTS_DIR,
  "-VoiceName",
  "Microsoft Helena Desktop",
  "-Rate",
  String(RATE),
  "-Volume",
  String(VOLUME),
]);

const wavs = LINEAS.map((_, i) => join(TTS_DIR, `voz-${String(i + 1).padStart(2, "0")}.wav`));
for (const wav of wavs) {
  if (!existsSync(wav)) throw new Error(`Falta el WAV: ${wav}`);
}
const duraciones = wavs.map(duracionWav);

let cursor = CABECERA;
const lineas = LINEAS.map((texto, i) => {
  const start = cursor;
  const end = start + duraciones[i];
  cursor = end + HUECO;
  return { indice: i + 1, texto, start, end, duracion: duraciones[i] };
});
const duracionTotal = Number((cursor - HUECO + COLA).toFixed(3));

const entradas = [];
const filtros = [];
lineas.forEach((linea, i) => {
  entradas.push("-i", wavs[i]);
  const delay = Math.round(linea.start * 1000);
  filtros.push(`[${i}:a]adelay=${delay}|${delay}[a${i}]`);
});
filtros.push(`${lineas.map((_, i) => `[a${i}]`).join("")}amix=inputs=${lineas.length}:duration=longest:normalize=0,apad=pad_dur=${COLA}[out]`);

ejecutar("ffmpeg", [
  "-y",
  ...entradas,
  "-filter_complex",
  filtros.join(";"),
  "-map",
  "[out]",
  "-ar",
  "22050",
  "-ac",
  "1",
  SALIDA,
]);

writeFileSync(
  TIMING,
  JSON.stringify(
    {
      voz: "Microsoft Helena Desktop",
      rate: RATE,
      volume: VOLUME,
      cabecera: CABECERA,
      hueco: HUECO,
      cola: COLA,
      duracion: duracionTotal,
      lineas,
    },
    null,
    2,
  ) + "\n",
);

console.log(`voz: ${SALIDA}`);
console.log(`duración: ${duracionTotal.toFixed(2)} s (${lineas.length} líneas, rate ${RATE}, volumen ${VOLUME})`);
for (const linea of lineas) {
  console.log(`  ${linea.indice}. ${linea.start.toFixed(2)}–${linea.end.toFixed(2)} s`);
}
