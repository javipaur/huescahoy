#!/usr/bin/env node
/**
 * QA del reel vertical de las Jornadas Gastronómicas de Huesca.
 *
 * Exige 1080×1920, 30 fps (r_frame_rate=30/1) y 15–20 s.
 *
 * Localización de la sonda, en orden:
 *   1. `ffprobe` en PATH (o FFPROBE_PATH).
 *   2. Paquete `ffprobe-static` instalado.
 *   3. Ruta conocida bajo %TEMP%\opencode\ffmpeg-temp.
 * Si no hay ffprobe, usa `ffmpeg` (PATH, `ffmpeg-static` o esa misma ruta)
 * y parsea lasalida de `-i`, que expone exactamente los mismos campos.
 * Ninguna de las dos rutas modifica el vídeo ni consulta la red.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const VIDEO = resolve(RAIZ, "output", "reel", "reel.mp4");

const ANCHO = 1080;
const ALTO = 1920;
const FPS = "30/1";
const DURACION_MIN = 15;
const DURACION_MAX = 20;

function ejecutar(comando, args) {
  return spawnSync(comando, args, {
    encoding: "utf8",
    windowsHide: true,
    maxBuffer: 8 * 1024 * 1024,
  });
}

function desdePath(nombre) {
  const localizador = process.platform === "win32" ? "where.exe" : "which";
  const resultado = ejecutar(localizador, [nombre]);
  if (resultado.status !== 0) return null;
  const lineas = String(resultado.stdout || "")
    .split(/\r?\n/)
    .map((linea) => linea.trim())
    .filter(Boolean);
  return lineas[0] || null;
}

function desdePaquete(nombrePaquete) {
  try {
    const require = createRequire(import.meta.url);
    const valor = require(nombrePaquete);
    if (typeof valor === "string" && existsSync(valor)) return valor;
    const resuelto = require.resolve(nombrePaquete);
    return existsSync(resuelto) ? resuelto : null;
  } catch {
    return null;
  }
}

function rutasTemporales(nombre) {
  const temp = process.env.TEMP || process.env.TMP || "";
  if (!temp) return [];
  const raiz = join(temp, "opencode", "ffmpeg-temp", "node_modules");
  return [
    join(raiz, "ffprobe-static", "bin", "win32", "x64", `${nombre}.exe`),
    join(raiz, "ffmpeg-static", `${nombre}.exe`),
    join(temp, "opencode", "ffmpeg-temp", `${nombre}.exe`),
  ];
}

function primeroExistente(candidatos) {
  return candidatos.find((ruta) => ruta && existsSync(ruta)) || null;
}

/** Devuelve { exe, tipo } para ffprobe o, en su defecto, ffmpeg. */
function localizarSonda() {
  const ffprobe = primeroExistente([
    process.env.FFPROBE_PATH,
    desdePath("ffprobe"),
    desdePaquete("ffprobe-static"),
    ...rutasTemporales("ffprobe"),
  ]);
  if (ffprobe) return { exe: ffprobe, tipo: "ffprobe" };

  const ffmpeg = primeroExistente([
    process.env.FFMPEG_PATH,
    desdePath("ffmpeg"),
    desdePaquete("ffmpeg-static"),
    ...rutasTemporales("ffmpeg"),
  ]);
  if (ffmpeg) return { exe: ffmpeg, tipo: "ffmpeg" };
  return null;
}

function sondaFfprobe(exe) {
  const resultado = ejecutar(exe, [
    "-v",
    "error",
    "-select_streams",
    "v:0",
    "-show_entries",
    "stream=width,height,r_frame_rate,codec_name",
    "-show_entries",
    "format=duration",
    "-of",
    "json",
    VIDEO,
  ]);
  if (resultado.status !== 0) {
    throw new Error(`ffprobe falló: ${String(resultado.stderr || "").trim()}`);
  }
  const datos = JSON.parse(resultado.stdout || "{}");
  const stream = datos.streams?.[0] || {};
  return {
    ancho: Number(stream.width),
    alto: Number(stream.height),
    fps: String(stream.r_frame_rate || ""),
    duracion: Number(datos.format?.duration ?? stream.duration ?? NaN),
    codec: String(stream.codec_name || ""),
    crudo: String(resultado.stdout || "").trim(),
  };
}

function sondaFfmpeg(exe) {
  const resultado = ejecutar(exe, ["-hide_banner", "-i", VIDEO]);
  const salida = String(resultado.stderr || "");
  const video = salida.match(
    /Video:\s*([^,\n]+)[^\n]*?,\s*(\d{2,5})x(\d{2,5})[^\n]*?,\s*([\d.]+)\s*fps/,
  );
  const duracion = salida.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
  if (!video || !duracion) {
    throw new Error(`ffmpeg no pudo leer las propiedades del vídeo:\n${salida}`);
  }
  const fpsNumero = Number(video[4]);
  const fps = Number.isInteger(fpsNumero) ? `${fpsNumero}/1` : String(video[4]);
  const crudo = salida
    .split(/\r?\n/)
    .filter((linea) => /Duration:|Stream #0:0|Video:/.test(linea))
    .map((linea) => linea.trim())
    .join("\n");
  return {
    ancho: Number(video[2]),
    alto: Number(video[3]),
    fps,
    duracion:
      Number(duracion[1]) * 3600 +
      Number(duracion[2]) * 60 +
      Number(duracion[3]),
    codec: video[1].trim().split(/\s+/)[0],
    crudo,
  };
}

function main() {
  if (!existsSync(VIDEO)) {
    console.error(`FAIL: no existe ${VIDEO}`);
    console.error("Ejecuta primero: node scripts/render-reel.mjs");
    process.exit(1);
  }

  const sonda = localizarSonda();
  if (!sonda) {
    console.error("FAIL: no se encontró ffprobe ni ffmpeg (PATH, ffmpeg-static o %TEMP%\\opencode\\ffmpeg-temp)");
    process.exit(1);
  }

  let propiedades;
  try {
    propiedades =
      sonda.tipo === "ffprobe" ? sondaFfprobe(sonda.exe) : sondaFfmpeg(sonda.exe);
  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exit(1);
  }

  console.log(`sonda: ${sonda.tipo} (${sonda.exe})`);
  console.log(propiedades.crudo);
  console.log(
    `width=${propiedades.ancho} height=${propiedades.alto} ` +
      `r_frame_rate=${propiedades.fps} duration=${propiedades.duracion.toFixed(6)} ` +
      `codec=${propiedades.codec}`,
  );

  const errores = [];
  if (propiedades.ancho !== ANCHO) errores.push(`width=${propiedades.ancho} != ${ANCHO}`);
  if (propiedades.alto !== ALTO) errores.push(`height=${propiedades.alto} != ${ALTO}`);
  if (propiedades.fps !== FPS) errores.push(`r_frame_rate=${propiedades.fps} != ${FPS}`);
  if (
    !Number.isFinite(propiedades.duracion) ||
    propiedades.duracion < DURACION_MIN ||
    propiedades.duracion > DURACION_MAX
  ) {
    errores.push(
      `duration=${propiedades.duracion} fuera de [${DURACION_MIN}, ${DURACION_MAX}]`,
    );
  }

  if (errores.length > 0) {
    console.error(`FAIL: ${errores.join("; ")}`);
    process.exit(1);
  }

  console.log(`PASS: reel ${ANCHO}×${ALTO}, ${FPS}, ${propiedades.duracion.toFixed(3)} s`);
}

main();
