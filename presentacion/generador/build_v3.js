// v3: estilo terracota / blanco / marrón, tipografía Lato + Anton, logo de Bitcoin en cada slide.
// Pensada para leerse sola (sin presentador). Salida: presentacion/TP_Velas_Bitcoin_v3.pptx
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require("/Users/miamaffi/.claude/skills/synced/82d64b60-cfe7-4e08-a74b-992fc3f8441e_14c0dfea-1a2f-44f4-a3fa-0489f14a6392/pptx/scripts/apply_theme.js");

const ROOT = "/Users/miamaffi/Desktop/VELAS/";
const RES = ROOT + "resultados/";
const GEN = ROOT + "presentacion/generador/";
const OUT = process.argv[2] || ROOT + "presentacion/TP_Velas_Bitcoin_v3.pptx";

const HX = { terra: "D06A43", blanco: "FFFFFF", marron: "4A2416", marron2: "7A4A35", tan: "C9A27E", medio: "8A5A40", verde: "5E8B4F", rojo: "A8402E", grilla: "E6DCCF", papel: "F7F2EC" };
const THEME = {
  name: "Terracota",
  headFontFace: "Lato",
  bodyFontFace: "Lato",
  colors: { dk1: HX.marron, lt1: HX.blanco, dk2: HX.marron2, lt2: HX.papel, accent1: HX.terra, accent2: HX.verde, accent3: HX.rojo, accent4: HX.medio, accent5: HX.tan, accent6: HX.grilla, hlink: HX.terra, folHlink: HX.terra },
};
const DISPLAY = "Anton", SANS = "Lato";

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.author = "Maffi · Sinagra";
pres.title = "¿Qué patrones de velas esconde Bitcoin?";
pres.theme = { headFontFace: SANS, bodyFontFace: SANS };
const C = pres.SchemeColor;
const K = { marron: C.text1, blanco: C.background1, marron2: C.text2, papel: C.background2, terra: C.accent1, verde: C.accent2, rojo: C.accent3, medio: C.accent4, tan: C.accent5 };

pres.defineSlideMaster({ title: "TERRA", background: { color: HX.terra }, objects: [], slideNumber: { x: 9.05, y: 5.08, w: 0.45, h: 0.25, fontFace: SANS, fontSize: 9, color: HX.blanco, align: "right" } });
pres.defineSlideMaster({ title: "BLANCO", background: { color: HX.blanco }, objects: [], slideNumber: { x: 9.05, y: 5.08, w: 0.45, h: 0.25, fontFace: SANS, fontSize: 9, color: HX.terra, align: "right" } });

// ---------- helpers ----------
function borde(s, blanco) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.18, y: 0.18, w: 9.64, h: 5.265, fill: { type: "none" }, line: { color: blanco ? K.terra : K.blanco, width: 1, dashType: "sysDot" }, rectRadius: 0.12, objectName: "borde punteado" });
}
function logo(s, blanco, x = 9.0, y = 0.34, d = 0.46) {
  s.addImage({ path: GEN + "img/" + (blanco ? "btc_naranja.png" : "btc_blanco.png"), x, y, w: d, h: d, altText: "Logo de Bitcoin", objectName: "logo bitcoin" });
}
function T(s, text, o) { s.addText(text, Object.assign({ isTextBox: true, margin: 0, fontFace: SANS, fontSize: 14, color: K.marron, valign: "top" }, o)); }
let lastSec = "Inicio";
// slide de contenido: sección + título (parte regular + parte destacada) + bajada
function slide(tipo, paso, it, key, bajada, notes) {
  const blanco = tipo === "BLANCO";
  if (paso !== lastSec) { pres.addSection({ title: paso }); lastSec = paso; }
  const s = pres.addSlide({ masterName: tipo, sectionTitle: paso });
  borde(s, blanco);
  logo(s, blanco);
  T(s, paso.toUpperCase(), { x: 0.55, y: 0.38, w: 6, h: 0.22, fontSize: 9, bold: true, charSpacing: 2, color: blanco ? K.terra : K.blanco });
  const runs = [];
  if (it) runs.push({ text: it + " ", options: { fontFace: SANS, color: K.marron, fontSize: 30 } });
  runs.push({ text: key, options: { fontFace: DISPLAY, color: blanco ? K.terra : K.blanco, fontSize: 34 } });
  s.addText(runs, { isTextBox: true, x: 0.55, y: 0.6, w: 8.3, h: 0.72, margin: 0, valign: "bottom" });
  if (bajada) T(s, bajada, { x: 0.55, y: 1.36, w: 8.9, h: 0.36, fontSize: 14, color: blanco ? K.marron2 : K.marron });
  if (notes) s.addNotes(notes);
  return s;
}
function pngSize(file) { const b = fs.readFileSync(file); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }
function img(s, file, x, y, maxW, maxH, alt, align) {
  const f = file.startsWith("/") ? file : RES + file;
  const { w: pw, h: ph } = pngSize(f);
  let w = maxW, h = (w * ph) / pw;
  if (h > maxH) { h = maxH; w = (h * pw) / ph; }
  const xx = align === "left" ? x : x + (maxW - w) / 2;
  s.addImage({ path: f, x: xx, y, w, h, altText: alt, objectName: path.basename(f) });
  return { x: xx, y, w, h };
}
function rule(s, x, y, w, color) { s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color: color || K.tan, width: 0.75 }, objectName: "separador" }); }
function big(s, x, y, w, num, label, color, size, labelColor) {
  T(s, num, { x, y, w, h: 0.75, fontFace: DISPLAY, fontSize: size || 40, color: color || K.terra, valign: "bottom" });
  T(s, label, { x, y: y + 0.8, w, h: 0.7, fontSize: 12, color: labelColor || K.marron2 });
}
function candleShape(s, x, w, bodyTop, bodyBot, hi, lo, up, hollow) {
  const col = up ? K.verde : K.rojo;
  s.addShape(pres.shapes.RECTANGLE, { x: x + w / 2 - 0.006, y: hi, w: 0.012, h: Math.max(lo - hi, 0.005), fill: { color: col }, line: { type: "none" }, objectName: "mecha" });
  s.addShape(pres.shapes.RECTANGLE, { x, y: bodyTop, w, h: Math.max(bodyBot - bodyTop, 0.012), fill: { color: col }, line: { type: "none" }, objectName: "cuerpo" });
}
function filas(s, F, y0, dy, cols) {
  const [w1, w2] = cols || [2.7, 6.2];
  F.forEach((f, i) => {
    const y = y0 + i * dy;
    rule(s, 0.55, y, 8.9);
    T(s, f[0], { x: 0.55, y: y + 0.04, w: w1, h: dy - 0.06, fontSize: 13, bold: true, valign: "middle" });
    T(s, f[1], { x: 0.55 + w1 + 0.05, y: y + 0.04, w: w2, h: dy - 0.06, fontSize: 12, color: K.marron2, valign: "middle" });
  });
  rule(s, 0.55, y0 + F.length * dy, 8.9);
}
const chartBase = (extra) => Object.assign({
  catAxisLabelColor: HX.marron, valAxisLabelColor: HX.marron2, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", catAxisLabelFontSize: 10, valAxisLabelFontSize: 9,
  valGridLine: { color: HX.grilla, size: 0.5 }, catGridLine: { style: "none" }, catAxisLineColor: HX.tan, valAxisLineShow: false, catAxisMajorTickMark: "none", valAxisMajorTickMark: "none",
  dataLabelColor: HX.marron, dataLabelFontFace: "+mn-lt", dataLabelFontSize: 10, showLegend: false,
  titleFontFace: "+mn-lt", titleColor: HX.marron, titleFontSize: 11,
}, extra);

// ---------- datos de velas (copia actualizada hasta el 4-dic-2026) ----------
const rows = fs.readFileSync(GEN + "datos/btc_1d_hasta_2026-12-04.csv", "utf8").trim().split("\n").slice(1).map((l) => {
  const c = l.split(","); return { d: c[0].slice(0, 10), o: +c[1], h: +c[2], l: +c[3], c: +c[4] };
});
const byDate = new Map(rows.map((r, i) => [r.d, i]));
function velas(s, desde, hasta, X0, X1, Y0, Y1) {
  const a = byDate.get(desde), b = byDate.get(hasta), win = rows.slice(a, b + 1);
  const hi = Math.max(...win.map((r) => r.h)), lo = Math.min(...win.map((r) => r.l));
  const ys = (v) => Y0 + ((hi - v) / (hi - lo)) * (Y1 - Y0);
  const step = (X1 - X0) / win.length, bw = step * 0.62;
  win.forEach((r, i) => candleShape(s, X0 + i * step + (step - bw) / 2, bw, ys(Math.max(r.o, r.c)), ys(Math.min(r.o, r.c)), ys(r.h), ys(r.l), r.c >= r.o));
}
// velas mensuales
const mens = [];
rows.forEach((r) => {
  const m = r.d.slice(0, 7), last = mens[mens.length - 1];
  if (!last || last.m !== m) mens.push({ m, o: r.o, h: r.h, l: r.l, c: r.c });
  else { last.h = Math.max(last.h, r.h); last.l = Math.min(last.l, r.l); last.c = r.c; }
});
// polilínea (para dibujar el precio con coordenadas exactas)
function polyline(s, pts, color, width) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
  s.addShape(pres.shapes.CUSTOM_GEOMETRY, {
    x: x0, y: y0, w: x1 - x0, h: y1 - y0, line: { color, width }, fill: { type: "none" }, objectName: "precio",
    points: pts.map((p, i) => (i === 0 ? { x: p[0] - x0, y: p[1] - y0, moveTo: true } : { x: p[0] - x0, y: p[1] - y0 })),
  });
}
const fmt = (n) => n.toLocaleString("es-AR");

// =====================================================================
// 1 PORTADA
{
  pres.addSection({ title: "Inicio" });
  const s = pres.addSlide({ masterName: "TERRA", sectionTitle: "Inicio" });
  borde(s, false);
  s.addImage({ path: GEN + "img/btc_blanco.png", x: 4.55, y: 0.7, w: 0.9, h: 0.9, altText: "Logo de Bitcoin", objectName: "logo bitcoin" });
  s.addText([
    { text: "¿Qué patrones de velas esconde ", options: { fontFace: SANS, color: K.marron, fontSize: 34 } },
    { text: "Bitcoin", options: { fontFace: DISPLAY, color: K.blanco, fontSize: 60 } },
    { text: "?", options: { fontFace: SANS, color: K.marron, fontSize: 34 } },
  ], { isTextBox: true, x: 0.9, y: 1.7, w: 8.2, h: 2.0, margin: 0, align: "center", valign: "middle" });
  T(s, "Velas japonesas + Deep Learning", { x: 0.9, y: 3.85, w: 8.2, h: 0.35, fontSize: 14, color: K.marron, align: "center" });
  T(s, "Maffi · Sinagra", { x: 0.9, y: 4.25, w: 8.2, h: 0.35, fontSize: 16, color: K.blanco, align: "center" });
  s.addNotes("En una frase: miramos 15 años de velas diarias de Bitcoin para ver qué patrones tienen y si sirven para anticipar la semana siguiente.");
}

// 2 QUÉ ES BITCOIN
{
  const s = slide("BLANCO", "1 · Contexto", "Qué es", "Bitcoin", "Dinero digital, sin banco central y con una cantidad máxima fija.",
    "Plata digital que nadie imprime. Lo importante para el trabajo: opera 24/7 y cada 4 años la emisión nueva se corta a la mitad (halving), un shock de oferta que se conoce de antemano.");
  const L = [["Sin banco central", "las transacciones quedan en un registro público (blockchain) que mantienen los mineros"], ["21 millones", "es el máximo de bitcoins que van a existir; ya se emitió más del 95%"], ["24/7", "opera todos los días, a toda hora: cada vela diaria es un día completo"]];
  L.forEach(([a, b], i) => {
    const y = 1.95 + i * 1.0;
    T(s, a, { x: 0.55, y, w: 4.2, h: 0.45, fontFace: DISPLAY, fontSize: 24, color: K.terra });
    T(s, b, { x: 0.55, y: y + 0.45, w: 4.2, h: 0.5, fontSize: 12 });
  });
  T(s, "HALVING: CADA ~4 AÑOS LA RECOMPENSA SE DIVIDE POR 2", { x: 5.0, y: 1.95, w: 4.45, h: 0.25, fontSize: 9, bold: true, charSpacing: 1, color: K.terra });
  [["2012", "25 BTC"], ["2016", "12,5"], ["2020", "6,25"], ["2024", "3,125"], ["~2028", "1,5625"]].forEach((r, i) => {
    const y = 2.3 + i * 0.5;
    rule(s, 5.0, y, 4.45);
    T(s, r[0], { x: 5.0, y: y + 0.08, w: 2, h: 0.35, fontSize: 15 });
    T(s, r[1], { x: 7.2, y: y + 0.08, w: 2.25, h: 0.35, fontSize: 15, bold: true, align: "right" });
  });
  T(s, "Baja la emisión nueva, no la cantidad que ya existe.", { x: 5.0, y: 4.85, w: 4.45, h: 0.3, fontSize: 11, color: K.marron2 });
}

// 3 SUBIDAS Y CAÍDAS (contexto con flechas)
{
  const s = slide("BLANCO", "1 · Contexto", "Subidas y caídas", "de Bitcoin", "17 veces el precio se duplicó o se cortó a la mitad. Casi siempre hubo una noticia detrás.",
    "El precio en escala logarítmica (cada línea horizontal multiplica por 10). Marcamos los movimientos más grandes y la noticia que los acompañó. Primera idea: los grandes movimientos vienen de afuera de las velas.");
  const X0 = 0.75, X1 = 9.35, Y0 = 2.05, Y1 = 4.7;
  const ser = rows.filter((r, i) => r.d >= "2011-09-01" && i % 7 === 0);
  const t0 = Date.parse("2011-09-01"), t1 = Date.parse("2026-12-04");
  const lmin = Math.log10(2), lmax = Math.log10(200000);
  const xOf = (d) => X0 + ((Date.parse(d) - t0) / (t1 - t0)) * (X1 - X0);
  const yOf = (p) => Y1 - ((Math.log10(p) - lmin) / (lmax - lmin)) * (Y1 - Y0);
  [10, 100, 1000, 10000, 100000].forEach((v) => {
    rule(s, X0, yOf(v), X1 - X0, HX.grilla);
    T(s, "$" + fmt(v), { x: 0.2, y: yOf(v) - 0.1, w: 0.52, h: 0.2, fontSize: 7, color: K.marron2, align: "right" });
  });
  [2012, 2014, 2016, 2018, 2020, 2022, 2024, 2026].forEach((a) => T(s, String(a), { x: xOf(a + "-01-01") - 0.3, y: Y1 + 0.05, w: 0.6, h: 0.2, fontSize: 8, color: K.marron2, align: "center" }));
  polyline(s, ser.map((r) => [xOf(r.d), yOf(r.c)]), HX.marron, 1.25);
  // eventos: [fecha, precio, texto, sube?, arriba?, centro de la etiqueta]
  const E = [
    ["2013-12-04", 1132, "China prohíbe a los bancos y quiebra Mt. Gox: -85%", false, true, 1.75],
    ["2017-12-16", 19188, "Boom de las ICO y futuros en Cboe: pico de $19.000", true, true, 3.75],
    ["2021-11-08", 67559, "Tesla, El Salvador y ETF de futuros: pico de $69.000", true, true, 5.95],
    ["2025-10-06", 124728, "Pico de $126.000 y liquidaciones récord por los aranceles: -64%", false, true, 8.3],
    ["2018-12-15", 3180, "Estalla la burbuja de las ICO: -83%", false, false, 3.4],
    ["2020-03-12", 4842, "Pánico del COVID: -37% en un día", false, false, 5.0],
    ["2022-11-21", 15766, "Caen Terra/Luna y FTX: -77%", false, false, 6.6],
    ["2024-01-10", 46000, "La SEC aprueba los ETF de bitcoin", true, false, 8.3],
  ];
  E.forEach(([d, p, txt, up, arriba, cx]) => {
    const px = xOf(d), py = yOf(p), col = up ? HX.verde : HX.rojo;
    const ly = arriba ? 1.72 : 4.95, lw = 1.5;
    const ex = cx, ey = arriba ? ly + 0.34 : ly - 0.02;   // extremo del conector en la etiqueta
    // conector en codo: vertical desde el punto hasta la altura de la etiqueta, y horizontal hasta su centro
    s.addShape(pres.shapes.LINE, { x: px, y: Math.min(py, ey), w: 0, h: Math.abs(py - ey), line: { color: col, width: 0.75 }, objectName: "conector" });
    if (Math.abs(px - ex) > 0.01) s.addShape(pres.shapes.LINE, { x: Math.min(px, ex), y: ey, w: Math.abs(px - ex), h: 0, line: { color: col, width: 0.75 }, objectName: "conector" });
    s.addShape(pres.shapes.OVAL, { x: px - 0.05, y: py - 0.05, w: 0.1, h: 0.1, fill: { color: col }, line: { type: "none" }, objectName: "punto" });
    T(s, txt, { x: cx - lw / 2, y: ly, w: lw, h: 0.34, fontSize: 8, color: up ? K.verde : K.rojo, align: "center", valign: arriba ? "bottom" : "top" });
  });
}

// 4 POR QUÉ BITCOIN
{
  const s = slide("BLANCO", "1 · Contexto", "Por qué", "Bitcoin", "Se mueve mucho y cada vela es un día completo.",
    "Comparamos 8 activos en el mismo período. Bitcoin se mueve tres veces más que la bolsa, tiene 365 velas por año y nunca abre con salto: toda la información del día está en la vela.");
  const A = [["Oro", 18], ["S&P 500", 19], ["Nasdaq", 23], ["Eli Lilly", 31], ["Bitcoin", 67], ["Ethereum", 85], ["Litecoin", 92], ["Ripple", 105]];
  s.addChart(pres.charts.BAR, [{ name: "Volatilidad anual (%)", labels: A.map((a) => a[0]), values: A.map((a) => a[1]) }], chartBase({
    x: 0.45, y: 1.8, w: 5.6, h: 3.3, barDir: "bar", chartColors: A.map((a) => (a[0] === "Bitcoin" ? HX.terra : HX.tan)), barGapWidthPct: 45,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0"%"', valAxisHidden: true, valGridLine: { style: "none" },
    showTitle: true, title: "Cuánto se mueve por año (volatilidad), 2017-2026",
  }));
  big(s, 6.4, 1.8, 3.0, "365", "velas por año (252 en la bolsa)", K.terra, 36);
  big(s, 6.4, 3.25, 3.0, "0%", "de días con salto de apertura (31% en la bolsa)", K.terra, 36);
}

// 5 LA TENDENCIA
{
  const s = slide("BLANCO", "1 · Contexto", "La tendencia", "de largo plazo", "Si en el largo plazo siempre sube, ¿por qué es tan difícil predecirlo?",
    "Velas mensuales desde 2011, en escala logarítmica. La tendencia de largo plazo es claramente alcista, pero eso no ayuda a predecir la semana: casi la mitad de los días cierran en rojo y hubo cinco caídas de más de 60%.");
  const X0 = 0.75, X1 = 5.95, Y0 = 1.95, Y1 = 4.75;
  const lmin = Math.log10(2), lmax = Math.log10(200000);
  const yOf = (p) => Y1 - ((Math.log10(Math.max(p, 2)) - lmin) / (lmax - lmin)) * (Y1 - Y0);
  [10, 100, 1000, 10000, 100000].forEach((v) => {
    rule(s, X0, yOf(v), X1 - X0, HX.grilla);
    T(s, "$" + fmt(v), { x: 0.2, y: yOf(v) - 0.1, w: 0.52, h: 0.2, fontSize: 7, color: K.marron2, align: "right" });
  });
  const step = (X1 - X0) / mens.length, bw = step * 0.7;
  mens.forEach((m, i) => {
    candleShape(s, X0 + i * step + (step - bw) / 2, bw, yOf(Math.max(m.o, m.c)), yOf(Math.min(m.o, m.c)), yOf(m.h), yOf(m.l), m.c >= m.o);
    if (m.m.endsWith("-01") && +m.m.slice(0, 4) % 3 === 0) T(s, m.m.slice(0, 4), { x: X0 + i * step - 0.25, y: Y1 + 0.05, w: 0.5, h: 0.2, fontSize: 8, color: K.marron2, align: "center" });
  });
  T(s, "Velas mensuales, ago-2011 a dic-2026 (escala logarítmica)", { x: X0, y: Y1 + 0.27, w: X1 - X0, h: 0.2, fontSize: 9, color: K.marron2, align: "center" });
  big(s, 6.4, 1.8, 3.05, "52% / 48%", "de los días cierran en verde / en rojo: a corto plazo, casi una moneda.", K.terra, 30);
  big(s, 6.4, 3.25, 3.05, "5 caídas", "de más de 60% en 15 años (−85%, −83%, −63%, −77%, −64%).", K.terra, 30);
}

// 6 CÓMO LLEGAMOS A LA PREGUNTA
{
  const s = slide("BLANCO", "2 · Pregunta", "Cómo llegamos", "a la pregunta", "La pregunta cambió varias veces; cada cambio tuvo un motivo.",
    "Empezamos queriendo predecir precios y la cátedra nos marcó que eso no se puede comprobar. Fuimos acotando hasta una pregunta descriptiva y una sub-pregunta comprobable. Cada cambio quedó registrado con OpenSpec.");
  const Q = [
    ["¿Cuánto va a valer Bitcoin? ¿En qué momento del ciclo estamos?", "DESCARTADA", "no se puede comprobar (corrección de la cátedra)", HX.rojo],
    ["¿Las velas semanales muestran ciclos que se repiten?", "DESCARTADA", "muy pocos datos: unas 800 velas semanales", HX.rojo],
    ["¿Los patrones anticipan el precio a 1, 3, 7, 14 o 30 días?", "ACOTADA", "nos quedamos con 7 días y solo velas diarias", HX.medio],
    ["¿El precio de hoy ya estaba anunciado en las velas?", "ADOPTADA", "como prueba: entrenar con el pasado y examinar el ciclo actual", HX.verde],
    ["¿Qué patrones de velas esconde Bitcoin y qué nos dicen?", "FINAL", "pregunta central del trabajo", HX.terra],
  ];
  Q.forEach(([q, est, mot, col], i) => {
    const y = 1.85 + i * 0.6;
    s.addShape(pres.shapes.OVAL, { x: 0.6, y: y + 0.12, w: 0.2, h: 0.2, fill: { color: col }, line: { type: "none" }, objectName: "paso" });
    if (i < Q.length - 1) s.addShape(pres.shapes.LINE, { x: 0.7, y: y + 0.32, w: 0, h: 0.4, line: { color: HX.tan, width: 1 }, objectName: "conector" });
    T(s, q, { x: 1.0, y, w: 5.3, h: 0.44, fontSize: 12.5, bold: i === Q.length - 1, valign: "middle" });
    T(s, est, { x: 6.4, y, w: 1.15, h: 0.44, fontSize: 9, bold: true, charSpacing: 1, color: col, valign: "middle" });
    T(s, mot, { x: 7.55, y, w: 1.95, h: 0.44, fontSize: 9.5, color: K.marron2, valign: "middle" });
  });
  T(s, "Cada cambio de rumbo quedó registrado con OpenSpec: antes de tocar el código, escribimos la propuesta, las tareas y lo que tenía que cumplir el cambio.", { x: 0.55, y: 4.88, w: 8.3, h: 0.3, fontSize: 9, color: K.marron2 });
}

// 7 LA PREGUNTA
{
  const s = slide("TERRA", "2 · Pregunta", "La", "pregunta", null,
    "Dos preguntas: primero describir qué patrones hay; después algo que se puede comprobar: con lo aprendido del pasado, ¿se podía anticipar la semana siguiente del ciclo actual?");
  T(s, "1. DESCRIBIR", { x: 0.9, y: 1.75, w: 4, h: 0.25, fontSize: 10, bold: true, charSpacing: 2, color: K.marron });
  T(s, "¿Qué patrones de velas esconde Bitcoin?", { x: 0.9, y: 2.05, w: 8.2, h: 0.6, fontFace: DISPLAY, fontSize: 26, color: K.blanco });
  T(s, "2. PREDECIR", { x: 0.9, y: 3.05, w: 4, h: 0.25, fontSize: 10, bold: true, charSpacing: 2, color: K.marron });
  T(s, "Mirando solo las velas, ¿se puede saber si la semana siguiente sube, baja o queda lateral?", { x: 0.9, y: 3.35, w: 8.2, h: 0.9, fontSize: 20, color: K.marron });
}

// 8 QUÉ ES UNA VELA
{
  const s = slide("BLANCO", "3 · Datos", "Qué es una", "vela japonesa", "Cada vela resume un día con cuatro precios: apertura, máximo, mínimo y cierre.",
    "La vela es la unidad de todo el trabajo. El cuerpo va de la apertura al cierre: verde si cerró más arriba, roja si cerró más abajo. Las mechas marcan hasta dónde llegó el precio en el día. A la derecha, cómo se ven las velas reales de Bitcoin.");
  // anatomía: vela verde (etiquetas a la izquierda) y vela roja (etiquetas a la derecha)
  const drawBig = (x, up) => {
    const col = up ? K.verde : K.rojo;
    s.addShape(pres.shapes.RECTANGLE, { x: x + 0.21, y: 1.95, w: 0.025, h: 2.65, fill: { color: col }, line: { type: "none" }, objectName: "mecha" });
    s.addShape(pres.shapes.RECTANGLE, { x, y: 2.55, w: 0.45, h: 1.45, fill: { color: col }, line: { type: "none" }, objectName: "cuerpo" });
  };
  const GX = 1.55, RX = 3.0;
  drawBig(GX, true); drawBig(RX, false);
  const labL = (y, t) => { rule(s, GX - 0.3, y, 0.25, HX.tan); T(s, t, { x: GX - 1.4, y: y - 0.12, w: 1.05, h: 0.25, fontSize: 10, align: "right" }); };
  const labR = (y, t) => { rule(s, RX + 0.5, y, 0.25, HX.tan); T(s, t, { x: RX + 0.8, y: y - 0.12, w: 1.05, h: 0.25, fontSize: 10 }); };
  labL(1.97, "máximo"); labL(2.57, "cierre"); labL(3.98, "apertura"); labL(4.58, "mínimo");
  labR(1.97, "máximo"); labR(2.57, "apertura"); labR(3.98, "cierre"); labR(4.58, "mínimo");
  T(s, "sube", { x: GX - 0.2, y: 4.72, w: 0.85, h: 0.25, fontSize: 11, bold: true, color: K.verde, align: "center" });
  T(s, "baja", { x: RX - 0.2, y: 4.72, w: 0.85, h: 0.25, fontSize: 11, bold: true, color: K.rojo, align: "center" });
  T(s, "cuerpo", { x: GX + 0.45, y: 3.15, w: RX - GX - 0.45, h: 0.25, fontSize: 10, color: K.marron2, align: "center" });
  T(s, "mechas", { x: GX + 0.45, y: 2.1, w: RX - GX - 0.45, h: 0.25, fontSize: 10, color: K.marron2, align: "center" });
  velas(s, "2025-09-05", "2025-11-03", 5.0, 9.4, 2.0, 4.45);
  T(s, "60 velas diarias reales de Bitcoin (sep-nov 2025): el pico del ciclo y la caída", { x: 5.0, y: 4.6, w: 4.4, h: 0.4, fontSize: 9.5, color: K.marron2, align: "center" });
}

// 9 LOS DATOS
{
  const s = slide("BLANCO", "3 · Datos", "Los", "datos", "Base propia armada desde Bitstamp y dividida por ciclos de halving.",
    "Bajamos las velas de 1 hora de la API de Bitstamp desde 2011, las convertimos en diarias y las validamos contra la diaria oficial y contra Coinbase. Dividimos por fecha usando los halvings: el modelo nunca ve el futuro. El test es el ciclo actual entero.");
  big(s, 0.55, 1.8, 2.6, "5.588", "velas diarias (desde 134.100 velas de 1 hora)", K.terra, 34);
  big(s, 3.35, 1.8, 2.6, "0,0%", "de diferencia con la diaria oficial de Bitstamp", K.terra, 34);
  big(s, 6.15, 1.8, 3.3, "Desde 2013", "antes había muy pocas operaciones (10% de las horas en 2011)", K.terra, 34);
  const P = [["Entrenamiento", "2013 → 2020: el modelo aprende", 2680, HX.tan], ["Validación", "2020 → 2024: elegimos versiones", 1433, HX.medio], ["Test", "2024 → hoy: examen final", 952, HX.terra]];
  const tot = 2680 + 1433 + 952, W = 8.9; let x = 0.55;
  P.forEach(([n, f, k, col]) => {
    const w = (W * k) / tot - 0.06;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 3.55, w, h: 0.4, fill: { color: col }, line: { type: "none" }, objectName: "período " + n });
    T(s, n + " · " + fmt(k) + " días", { x, y: 4.03, w: Math.max(w, 2.4), h: 0.3, fontSize: 13, bold: true });
    T(s, f, { x, y: 4.33, w: Math.max(w, 2.4), h: 0.3, fontSize: 11, color: K.marron2 });
    x += w + 0.06;
  });
  T(s, "Entre período y período dejamos 7 días afuera (embargo), para que ninguna respuesta cruce el corte.", { x: 0.55, y: 4.8, w: 8.3, h: 0.3, fontSize: 10, color: K.marron2 });
}

// 10 QUÉ PREDECIMOS
{
  const s = slide("BLANCO", "3 · Datos", "Qué", "predecimos", "Para cada día: ¿qué pasa en los 7 días siguientes?",
    "No predecimos precios: predecimos una de tres clases. Dividimos por la volatilidad porque un +3% no significa lo mismo en un mes tranquilo que en uno agitado. El umbral deja un tercio de días en cada clase: el azar acierta 33%.");
  s.addText([
    { text: "z", options: { fontFace: DISPLAY, color: K.terra, fontSize: 30 } },
    { text: "  =  retorno de los 7 días siguientes  ÷  volatilidad reciente", options: { fontFace: SANS, color: K.marron, fontSize: 19 } },
  ], { isTextBox: true, x: 0.55, y: 1.95, w: 8.9, h: 0.6, margin: 0, valign: "middle" });
  [["sube", "z mayor que +0,38", K.verde], ["lateral", "z entre −0,38 y +0,38", K.medio], ["baja", "z menor que −0,38", K.rojo]].forEach(([t, d, col], i) => {
    const x = 0.55 + i * 3.0;
    T(s, t, { x, y: 2.85, w: 2.8, h: 0.6, fontFace: DISPLAY, fontSize: 32, color: col });
    T(s, d, { x, y: 3.45, w: 2.8, h: 0.35, fontSize: 14 });
  });
  rule(s, 0.55, 4.05, 8.9);
  T(s, "Ejemplo: el 6-oct-2025 Bitcoin cerró en $124.728 y 7 días después en $115.265 (−7,6%). Con una volatilidad reciente de 3,8%, z = −2,06: baja.", { x: 0.55, y: 4.18, w: 8.9, h: 0.5, fontSize: 12, color: K.marron2 });
  T(s, "Un tercio de los días cae en cada clase: tirar un dado acierta 33%.", { x: 0.55, y: 4.7, w: 8.9, h: 0.3, fontSize: 12, color: K.marron2 });
}

// 11 CÓMO EVALUAMOS
{
  const s = slide("BLANCO", "3 · Datos", "Cómo", "evaluamos", "Las reglas se fijaron antes de mirar el examen final.",
    "Escribimos 15 hipótesis antes de correr, con qué resultado las respalda y cuál las refuta. Todas las decisiones se toman en validación; el test se mira una sola vez. Como probamos muchos modelos, corregimos los p-valores con Holm: si probás 15 cosas, alguna sale 'significativa' por suerte.");
  filas(s, [
    ["La vara", "decir siempre la clase más común del entrenamiento (“sube”): acierta 32,4% en el test"],
    ["Para aprobar", "superar la vara por 2 puntos o más y que la diferencia no sea suerte (p corregido < 0,05)"],
    ["Si cumple una sola", "lo llamamos indicio, no prueba"],
    ["Para decidir cambios", "un cambio se adopta solo si mejora más que el ruido en validación"],
    ["15 hipótesis", "escritas antes, cada una con qué resultado la respalda y cuál la refuta"],
  ], 1.9, 0.6, [2.3, 6.5]);
}

// 12 CÓMO SE VEN LOS PATRONES CLÁSICOS
{
  const s = slide("BLANCO", "4 · Patrones", "Cómo se ven los", "patrones clásicos", "Siete figuras de los manuales de análisis técnico que buscamos en Bitcoin.",
    "Cada patrón es una forma de una a tres velas que, según los manuales, anticipa lo que viene. Por ejemplo, el martillo después de una bajada sugiere un rebote. Buscamos los siete en toda la historia de Bitcoin.");
  // velas esquemáticas: [o, h, l, c] en escala 0-10 (10 = arriba)
  const P = [
    ["Martillo", "tras una bajada, mecha inferior larga: posible rebote", [[8, 8.5, 6, 6.5], [6.5, 7, 4.5, 5], [5, 5.3, 3, 3.5], [3.2, 3.6, 0.5, 3.6]]],
    ["Estrella fugaz", "tras una subida, mecha superior larga: posible caída", [[2, 3.5, 1.5, 3.3], [3.3, 5, 3, 4.8], [4.8, 6.5, 4.5, 6.3], [6.3, 9.5, 6, 6.6]]],
    ["Envolvente alcista", "una verde grande envuelve a la roja anterior: sube", [[7, 7.5, 5, 5.5], [5.5, 6, 4, 4.5], [5, 5.3, 4, 4.3], [4, 7.2, 3.8, 7]]],
    ["Envolvente bajista", "una roja grande envuelve a la verde anterior: baja", [[3, 4.5, 2.5, 4], [4, 5.5, 3.5, 5.2], [5.2, 5.8, 5, 5.6], [6, 6.2, 2.5, 2.8]]],
    ["Doji", "apertura y cierre casi iguales: indecisión", [[4, 6, 3.5, 5.5], [5.5, 7, 5, 6.5], [6.5, 8.5, 4.5, 6.55]]],
    ["Tres soldados blancos", "tres velas verdes seguidas: sube", [[2, 3, 1.5, 2.8], [2.6, 5, 2.4, 4.8], [4.6, 7, 4.4, 6.8], [6.6, 9, 6.4, 8.8]]],
    ["Tres cuervos negros", "tres velas rojas seguidas: baja", [[8, 8.5, 7, 7.2], [7.4, 7.6, 5, 5.2], [5.4, 5.6, 3, 3.2], [3.4, 3.6, 1, 1.2]]],
  ];
  P.forEach(([n, d, cs], i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 0.55 + col * 2.25, y = 1.9 + row * 1.6, bw = 0.17, gap = 0.3;
    const ys = (v) => y + 0.95 - (v / 10) * 0.9;
    const x0 = x + (1.9 - cs.length * gap) / 2;
    cs.forEach(([o, h, l, c], k) => {
      const hl = k === cs.length - 1 || n.startsWith("Tres") && k > 0 || n.startsWith("Envolvente") && k >= cs.length - 2;
      candleShape(s, x0 + k * gap, bw, ys(Math.max(o, c)), ys(Math.min(o, c)), ys(h), ys(l), c >= o);
    });
    T(s, n, { x, y: y + 1.0, w: 2.05, h: 0.25, fontSize: 12, bold: true });
    T(s, d, { x, y: y + 1.24, w: 2.05, h: 0.36, fontSize: 9, color: K.marron2 });
  });
  const x = 0.55 + 3 * 2.25, y = 1.9 + 1.6;
  T(s, "CÓMO LEERLAS", { x, y: y + 0.2, w: 2.1, h: 0.25, fontSize: 9, bold: true, charSpacing: 1, color: K.terra });
  T(s, "Verde: cerró más arriba de donde abrió. Roja: cerró más abajo. Cada dibujo muestra el contexto y, al final, el patrón.", { x, y: y + 0.35, w: 2.1, h: 1.1, fontSize: 10, color: K.marron2 });
}

// 13 PATRONES CLÁSICOS: RESULTADO
{
  const s = slide("BLANCO", "4 · Patrones", "¿Funcionan los", "patrones clásicos?", "Casi todos son ruido. El único que funcionó se fue apagando.",
    "Medimos cuánto más se movía la semana siguiente después de cada patrón, comparado con un día cualquiera. El martillo aparece solo 29 veces en 13 años y no se distingue del azar. Tres soldados blancos sí funcionaba, pero su efecto bajó ciclo a ciclo hasta desaparecer.");
  s.addChart(pres.charts.BAR, [{ name: "Tres soldados blancos", labels: ["2013-2020", "2020-2024", "Ciclo actual"], values: [0.53, 0.31, -0.11] }], chartBase({
    x: 0.45, y: 1.8, w: 5.7, h: 3.3, barDir: "col", chartColors: [HX.verde, HX.verde, HX.verde], invertedColors: [HX.rojo, HX.rojo, HX.rojo], barGapWidthPct: 70,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "+0.00;−0.00", valAxisMinVal: -0.2, valAxisMaxVal: 0.7, valAxisHidden: true, valGridLine: { style: "none" },
    showTitle: true, title: "Tres soldados blancos: cuánto empuja la semana siguiente",
  }));
  big(s, 6.5, 1.85, 2.95, "29 veces", "aparece el martillo en 13 años. Sin efecto.", K.terra, 32);
  big(s, 6.5, 3.35, 2.95, "1 de 7", "patrones clásicos funcionó, y en el ciclo actual ya no.", K.terra, 32);
}

// 14 PLANILLA DEL PROFESOR
{
  const s = slide("BLANCO", "4 · Patrones", "La planilla del", "profesor", "Después de 3 velas verdes, Bitcoin sube más seguido. Eli Lilly no.",
    "Replicamos la planilla del profe. 'Sharpe' mayor a 0,9 quiere decir que las 3 velas anteriores fueron casi todas verdes. En Bitcoin la probabilidad de subir más de 3% pasa de 27 a 32% y no es casualidad (p 0,005). En LLY no pasa (p 0,87).");
  s.addChart(pres.charts.BAR, [
    { name: "Cualquier día", labels: ["Bitcoin", "Eli Lilly"], values: [27.0, 11.2] },
    { name: "Después de 3 velas verdes", labels: ["Bitcoin", "Eli Lilly"], values: [32.0, 9.9] },
  ], chartBase({
    x: 0.45, y: 1.8, w: 5.7, h: 3.3, barDir: "col", barGrouping: "clustered", chartColors: [HX.tan, HX.terra], barGapWidthPct: 60,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0.0"%"', valAxisMinVal: 0, valAxisMaxVal: 40, valAxisHidden: true, valGridLine: { style: "none" },
    showLegend: true, legendPos: "b", legendColor: HX.marron, legendFontFace: "+mn-lt", legendFontSize: 10,
    showTitle: true, title: "Probabilidad de subir más de 3% en 3 días",
  }));
  big(s, 6.5, 1.9, 2.95, "+5 puntos", "en Bitcoin, y no es casualidad (p = 0,005)", K.terra, 32);
  big(s, 6.5, 3.4, 2.95, "−1 punto", "en Eli Lilly, la acción de la planilla (p = 0,87)", K.marron2, 32);
}

// 15 CICLOS DE HALVING
{
  const s = slide("BLANCO", "4 · Patrones", "Ciclos de", "halving", "El primer año después de cada halving siempre subió, cada vez menos.",
    "Alineamos los 4 ciclos con el día del halving como día cero. El primer año siempre subió, pero cada vez menos. La forma de las velas también cambia según el año del ciclo (p < 0,001). Es una regularidad de años, no sirve para operar la semana.");
  const H = [["2012", "2012-11-28"], ["2016", "2016-07-09"], ["2020", "2020-05-11"], ["2024", "2024-04-20"]];
  const N = 920, STEP = 10, labels = [];
  for (let d = 0; d <= N; d += STEP) labels.push(d % 100 === 0 ? String(d) : "");
  const series = H.map(([n, f]) => { const i0 = byDate.get(f), p0 = rows[i0].c; const v = []; for (let d = 0; d <= N; d += STEP) v.push(rows[i0 + d] ? +(rows[i0 + d].c / p0).toFixed(3) : null); return { name: "Ciclo " + n, labels, values: v }; });
  s.addChart(pres.charts.LINE, series, chartBase({
    x: 0.45, y: 1.8, w: 5.9, h: 3.3, chartColors: [HX.tan, HX.medio, HX.marron, HX.terra], lineSize: 2, lineDataSymbol: "none", valAxisLogScaleBase: 10,
    valAxisLabelFormatCode: '0.##"x"', valAxisMinVal: 0.5,
    showLegend: true, legendPos: "t", legendColor: HX.marron, legendFontFace: "+mn-lt", legendFontSize: 9,
    catAxisTitle: "días desde el halving (precio del día del halving = 1)", showCatAxisTitle: true, catAxisTitleColor: HX.marron2, catAxisTitleFontSize: 9,
  }));
  T(s, "PRIMER AÑO DE CADA CICLO", { x: 6.7, y: 1.85, w: 2.8, h: 0.25, fontSize: 9, bold: true, charSpacing: 2, color: K.terra });
  [["2012", "+8190%"], ["2016", "+286%"], ["2020", "+562%"], ["2024", "+31%"]].forEach(([a, b], i) => {
    const y = 2.2 + i * 0.6;
    T(s, a, { x: 6.7, y, w: 1.3, h: 0.5, fontSize: 14, valign: "middle" });
    T(s, b, { x: 8.0, y, w: 1.45, h: 0.5, fontFace: DISPLAY, fontSize: 24, color: K.terra, valign: "middle", align: "right" });
  });
}

// 16 FAMILIAS DE VELAS
{
  const s = slide("BLANCO", "4 · Patrones", "Familias de", "velas", "Un algoritmo agrupó semanas parecidas. Solo una familia sigue funcionando.",
    "Sin decirle qué buscar, un algoritmo de agrupamiento armó 10 familias de semanas parecidas. Entre clásicos y familias, 5 de 17 patrones fueron reales, pero 4 se apagaron en el ciclo actual. Solo sigue F10: una semana en bajada que termina con una vela roja fuerte anticipa otra semana floja.");
  img(s, "07_4_familias.png", 0.55, 1.8, 8.9, 1.1, "Semana típica de cada familia");
  s.addChart(pres.charts.BAR, [
    { name: "F8 · semana en subida, cierra con vela verde fuerte", labels: ["2013-2020", "2020-2024", "Ciclo actual"], values: [0.78, 0.32, 0.07] },
    { name: "F10 · semana en bajada, cierra con vela roja fuerte", labels: ["2013-2020", "2020-2024", "Ciclo actual"], values: [-0.21, -0.18, -0.28] },
  ], chartBase({
    x: 0.45, y: 3.0, w: 5.7, h: 2.15, barDir: "col", barGrouping: "clustered", chartColors: [HX.tan, HX.terra], barGapWidthPct: 60,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "+0.00;−0.00", valAxisMinVal: -0.45, valAxisMaxVal: 0.95, valAxisHidden: true, valGridLine: { style: "none" },
    showLegend: true, legendPos: "b", legendColor: HX.marron, legendFontFace: "+mn-lt", legendFontSize: 9,
  }));
  big(s, 6.5, 3.0, 2.95, "1 de 17", "patrones sigue funcionando hoy: F10.", K.terra, 32);
}

// 17 LOS MODELOS
{
  const s = slide("BLANCO", "5 · Predicción", "Los", "modelos", "De lo más simple a lo más complejo: si una red no le gana a una regla simple, no aporta.",
    "Antes de las redes pusimos reglas simples. Monte Carlo es lo que usa la industria: simular futuros posibles. Kronos y Chronos-2 son modelos ya entrenados con millones de series, usados tal cual.");
  filas(s, [
    ["Reglas simples", "azar, siempre “sube”, martillo, persistencia (la semana sigue como la anterior)"],
    ["Monte Carlo", "simula muchas semanas posibles sorteando días reales del último año"],
    ["Regresión logística", "modelo lineal con las variables de la planilla del profe"],
    ["CNN", "red convolucional: mira una foto de las velas"],
    ["LSTM", "red recurrente: lee las velas una por una, como una secuencia"],
    ["Kronos y Chronos-2", "modelos ya entrenados con millones de series, usados sin ajustar"],
    ["Ensamble", "dos modelos votan; si no coinciden, “lateral”"],
  ], 1.85, 0.44, [2.6, 6.2]);
}

// 18 CNN: DE LAS VELAS A LA FOTO
{
  const s = slide("BLANCO", "5 · Predicción", "La CNN:", "de las velas a la foto", "La red no ve números: ve una foto en blanco y negro de las últimas velas.",
    "Cada ventana de velas se dibuja como una foto: vela hueca si sube, rellena si baja, 3 píxeles de ancho por vela y el volumen abajo. La foto se escala al máximo y mínimo de la ventana, así una vela de 2014 y una de 2025 se ven comparables. Es la idea de Jiang, Kelly y Xiu (2023).");
  velas(s, "2025-09-07", "2025-10-06", 0.6, 4.4, 1.95, 3.55);
  T(s, "Lo que vemos nosotros: 30 velas hasta el 6-oct-2025", { x: 0.55, y: 3.65, w: 3.9, h: 0.25, fontSize: 10, color: K.marron2, align: "center" });
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 4.6, y: 2.6, w: 0.4, h: 0.3, fill: { color: K.terra }, line: { type: "none" }, objectName: "flecha" });
  img(s, "09_ejemplo_foto_cnn.png", 5.15, 1.95, 4.3, 1.6, "La misma ventana como la ve la CNN");
  T(s, "Lo que ve la red: una foto de 64 × 90 píxeles", { x: 5.15, y: 3.65, w: 4.3, h: 0.25, fontSize: 10, color: K.marron2, align: "center" });
  rule(s, 0.55, 4.1, 8.9);
  [["3 píxeles", "de ancho por vela"], ["Hueca / rellena", "sube / baja"], ["64 píxeles", "de alto, escalados a la ventana"], ["Volumen", "en la franja de abajo"]].forEach(([a, b], i) => {
    const x = 0.55 + i * 2.25;
    T(s, a, { x, y: 4.2, w: 2.15, h: 0.35, fontFace: DISPLAY, fontSize: 17, color: K.terra });
    T(s, b, { x, y: 4.55, w: 2.15, h: 0.3, fontSize: 11 });
  });
}

// 19 CNN: CON QUÉ FOTOS APRENDE
{
  const s = slide("BLANCO", "5 · Predicción", "La CNN:", "con qué fotos aprende", "2.680 fotos de 2013 a 2020, cada una con lo que pasó la semana siguiente.",
    "Para entrenar, la red ve miles de fotos con su respuesta. Acá hay ejemplos reales de cada clase. A simple vista no se distingue cuál precede a una subida y cuál a una bajada: eso ya anticipa lo difícil del problema.");
  img(s, "09_ejemplos_fotos_por_clase.png", 0.55, 1.85, 6.0, 3.25, "Ejemplos de fotos de entrenamiento por clase", "left");
  big(s, 6.85, 1.85, 2.6, "2.680", "fotos para aprender (entrenamiento, 2013-2020)", K.terra, 32);
  big(s, 6.85, 3.3, 2.6, "1.433", "fotos para elegir versiones (validación, 2020-2024)", K.terra, 32);
}

// 20 CNN: ARQUITECTURA
{
  const s = slide("BLANCO", "5 · Predicción", "La CNN:", "arquitectura", "Tres bloques que miran formas cada vez más grandes, y una salida con tres probabilidades.",
    "Cada bloque aplica filtros que detectan formas. El primero mira una vela por vez (el filtro mide 3 píxeles de ancho, una vela); el segundo combina velas vecinas; el tercero, patrones más largos. Al final, la red da una probabilidad para baja, lateral y sube y elegimos la más alta.");
  const B = [["Foto", "64 × 3N píxeles", "0", HX.tan], ["Bloque 1", "16 filtros: una vela", "288", HX.terra], ["Bloque 2", "32 filtros: pares de velas", "7.776", HX.terra], ["Bloque 3", "64 filtros: patrones largos", "30.912", HX.terra], ["Resumen", "grilla 4×4 + dropout 50%", "—", HX.medio], ["Salida", "baja · lateral · sube", "3.075", HX.marron]];
  B.forEach(([n, d, p, col], i) => {
    const x = 0.55 + i * 1.5;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.95, w: 1.3, h: 0.95, fill: { color: col }, line: { type: "none" }, rectRadius: 0.08, objectName: "capa " + n });
    T(s, n, { x, y: 2.05, w: 1.3, h: 0.35, fontSize: 13, bold: true, color: K.blanco, align: "center" });
    T(s, d, { x: x + 0.05, y: 2.4, w: 1.2, h: 0.45, fontSize: 9, color: K.blanco, align: "center" });
    T(s, p === "0" ? "" : p === "—" ? "" : p + " parámetros", { x, y: 2.95, w: 1.3, h: 0.25, fontSize: 9, color: K.marron2, align: "center" });
    if (i < B.length - 1) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 1.32, y: 2.33, w: 0.16, h: 0.18, fill: { color: K.tan }, line: { type: "none" }, objectName: "flecha" });
  });
  T(s, "POR QUÉ ASÍ", { x: 0.55, y: 3.4, w: 3, h: 0.25, fontSize: 9, bold: true, charSpacing: 2, color: K.terra });
  filas(s, [
    ["Chica a propósito", "42.051 parámetros: con 2.680 fotos, una red grande memorizaría en vez de aprender"],
    ["Solo se achica el alto", "el ancho es el tiempo: achicarlo mezclaría velas de días distintos"],
    ["Dropout 50%", "apaga neuronas al azar mientras entrena, para que no dependa de un solo detector"],
  ], 3.7, 0.45, [2.3, 6.5]);
}

// 21 CNN: CÓMO LA ENTRENAMOS
{
  const s = slide("BLANCO", "5 · Predicción", "La CNN:", "cómo la entrenamos", "Todo se decidió en validación, nunca mirando el examen final.",
    "La red aprende con las fotos de 2013-2020 y se frena cuando deja de mejorar en validación. Como cada entrenamiento arranca al azar, entrenamos 5 redes y promediamos. Probamos cuántas velas mirar: todas las ventanas empataban dentro del ruido, así que nos quedamos con la más simple, 5 velas.");
  filas(s, [
    ["Error con pesos", "hay más días de “sube”: los pesos evitan que la red diga “sube” de más"],
    ["Cuándo parar", "frena si en validación no mejora en 6 épocas (paró entre las 7 y las 15)"],
    ["5 redes", "con arranques al azar distintos, y se promedian sus probabilidades"],
    ["Hiperparámetros", "probamos 6 combinaciones: ninguna superó a la estándar"],
  ], 1.9, 0.5, [2.0, 3.4]);
  s.addChart(pres.charts.BAR, [{ name: "CNN", labels: ["5", "10", "20", "30", "60"], values: [35.6, 36.3, 35.3, 35.7, 33.7] }], chartBase({
    x: 6.1, y: 1.8, w: 3.4, h: 3.0, barDir: "col", chartColors: [HX.terra, HX.tan, HX.tan, HX.tan, HX.tan], barGapWidthPct: 50,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0.0"%"', dataLabelFontSize: 9, valAxisMinVal: 30, valAxisMaxVal: 38, valAxisHidden: true, valGridLine: { style: "none" },
    showTitle: true, title: "Acierto en validación según cuántas velas mira", titleFontSize: 10, catAxisTitle: "velas en la foto", showCatAxisTitle: true, catAxisTitleColor: HX.marron2, catAxisTitleFontSize: 9,
  }));
  T(s, "Diferencias de 1 punto entre ventanas son ruido.", { x: 6.1, y: 4.85, w: 3.4, h: 0.25, fontSize: 9, color: K.marron2, align: "center" });
}

// 22 CNN: QUÉ APRENDIÓ
{
  const s = slide("BLANCO", "5 · Predicción", "La CNN:", "qué aprendió", "Aprendió muy poco: deja de mejorar enseguida y casi siempre dice “lateral”.",
    "Izquierda: el error de cada una de las 5 redes en validación, época por época; mejora muy poco y se frena rápido. Derecha: lo que dijo la red contra lo que pasó; la columna 'lateral' concentra casi todo. Es su forma de decir 'no sé'.");
  img(s, "09_entrenamiento_cnn.png", 0.55, 1.85, 8.9, 2.25, "Entrenamiento de la CNN y matriz de confusión en validación");
  rule(s, 0.55, 4.2, 8.9);
  [["7 a 15 épocas", "y se frena: la señal en las fotos es débil"], ["71%", "de los días dice “lateral”"], ["35,5%", "de acierto en el test: +3,2 sobre la vara, sin significancia"]].forEach(([a, b], i) => {
    const x = 0.55 + i * 3.0;
    T(s, a, { x, y: 4.28, w: 2.9, h: 0.4, fontFace: DISPLAY, fontSize: 20, color: K.terra });
    T(s, b, { x, y: 4.68, w: 2.9, h: 0.4, fontSize: 11 });
  });
}

// 23 LA LSTM
{
  const s = slide("BLANCO", "5 · Predicción", "La", "LSTM", "La red recurrente: lee las últimas 10 velas una por una y va actualizando una memoria.",
    "La LSTM es la red más usada para series de tiempo. En vez de una foto recibe seis números por vela, en unidades de volatilidad, y se entrena exactamente igual que la CNN para que la comparación sea justa. En validación fue la mejor (39,2%), pero en el test fue de las peores (30,5%).");
  { const end = byDate.get("2025-10-06"), win = rows.slice(end - 9, end + 1);
    const hi = Math.max(...win.map((r) => r.h)), lo = Math.min(...win.map((r) => r.l));
    const ys = (v) => 1.95 + ((hi - v) / (hi - lo)) * 1.35;
    win.forEach((r, i) => candleShape(s, 0.7 + i * 0.36, 0.18, ys(Math.max(r.o, r.c)), ys(Math.min(r.o, r.c)), ys(r.h), ys(r.l), r.c >= r.o)); }
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 4.4, y: 2.45, w: 0.4, h: 0.3, fill: { color: K.terra }, line: { type: "none" }, objectName: "flecha" });
  T(s, "memoria", { x: 4.95, y: 2.35, w: 1.4, h: 0.5, fontFace: DISPLAY, fontSize: 24, color: K.terra, valign: "middle" });
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 6.45, y: 2.47, w: 0.3, h: 0.25, fill: { color: K.terra }, line: { type: "none" }, objectName: "flecha" });
  T(s, "baja · lateral · sube", { x: 6.85, y: 2.35, w: 3.1, h: 0.5, fontSize: 16, valign: "middle" });
  T(s, "10 velas reales hasta el 6-oct-2025, leídas de izquierda a derecha", { x: 0.55, y: 3.42, w: 4, h: 0.25, fontSize: 9, color: K.marron2 });
  const F = [["retorno", "cuánto se movió el día"], ["salto de apertura", "si abrió lejos del cierre anterior"], ["cuerpo", "fuerza y dirección del día"], ["mecha superior", "rechazo de precios altos"], ["mecha inferior", "rechazo de precios bajos"], ["volumen", "si se operó más de lo normal"]];
  F.forEach(([a, b], i) => {
    const col = i % 3, row = Math.floor(i / 3), x = 0.55 + col * 3.0, y = 3.85 + row * 0.55;
    T(s, a, { x, y, w: 2.8, h: 0.26, fontSize: 12, bold: true });
    T(s, b, { x, y: y + 0.24, w: 2.8, h: 0.26, fontSize: 11, color: K.marron2 });
  });
}

// 24 RESULTADOS
{
  const s = slide("BLANCO", "6 · Resultados", "Resultados", "del test", "Ningún modelo pasa la prueba estadística en el ciclo actual.",
    "El test son 952 días del ciclo actual que ningún modelo vio. La vara: decir siempre 'sube', 32,4%. El mejor es Monte Carlo con la historia del último año: +6,2 puntos, pero con la corrección por probar 15 modelos su p queda en 0,09, apenas arriba del umbral. Kronos y la CNN son indicios. La logística, la LSTM y el ensamble ni llegan a la vara.");
  const M = [["MC historia", 6.2], ["Kronos", 4.6], ["CNN", 3.2], ["CNN + halving", 2.8], ["Chronos-2", 2.3], ["Persistencia", 2.2], ["LSTM + halving", 2.2], ["Martillo", 1.9], ["Gemela", 1.6], ["Logística", 0.2], ["Azar", -0.4], ["MC paseo", -1.3], ["LSTM", -1.9], ["Ensamble", -2.0]].reverse();
  s.addChart(pres.charts.BAR, [{ name: "Puntos vs la vara", labels: M.map((m) => m[0]), values: M.map((m) => m[1]) }], chartBase({
    x: 0.45, y: 1.75, w: 5.3, h: 3.4, barDir: "bar", chartColors: M.map((m) => (m[1] >= 2 ? HX.terra : HX.tan)), invertedColors: M.map(() => HX.marron2), barGapWidthPct: 40,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "+0.0;−0.0", valAxisHidden: true, valGridLine: { style: "none" }, valAxisMinVal: -4, valAxisMaxVal: 8, catAxisLabelPos: "low", catAxisLabelFontSize: 9, dataLabelFontSize: 9,
    showTitle: true, title: "Puntos de acierto sobre la vara (32,4%)",
  }));
  big(s, 6.05, 1.8, 3.4, "38,6%", "acierta el mejor, Monte Carlo con historia (+6,2 puntos). Con la corrección: p = 0,09, no alcanza.", K.terra, 40);
  big(s, 6.05, 3.4, 3.4, "0 de 15", "modelos superan la prueba estadística.", K.terra, 40);
}

// 25 LA FASE DEL HALVING
{
  const s = slide("BLANCO", "6 · Resultados", "La fase del", "halving", "Ayudó en validación, pero no se sostuvo en el ciclo actual.",
    "Le dijimos a las redes en qué momento del ciclo de 4 años estaban. En validación mejoraron claramente, por encima del ruido, así que lo adoptamos. En el test la mejora de la CNN desaparece y la de la LSTM no es significativa. Lo que funcionaba en ciclos anteriores no se trasladó al actual.");
  s.addChart(pres.charts.BAR, [
    { name: "Sin fase del halving", labels: ["CNN · validación", "CNN · test", "LSTM · validación", "LSTM · test"], values: [35.5, 35.0, 38.9, 30.0] },
    { name: "Con fase del halving", labels: ["CNN · validación", "CNN · test", "LSTM · validación", "LSTM · test"], values: [40.3, 35.5, 42.6, 34.5] },
  ], chartBase({
    x: 0.45, y: 1.8, w: 6.0, h: 3.3, barDir: "col", barGrouping: "clustered", chartColors: [HX.tan, HX.terra], barGapWidthPct: 55,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0.0"%"', valAxisMinVal: 25, valAxisMaxVal: 46, valAxisHidden: true, valGridLine: { style: "none" },
    showLegend: true, legendPos: "b", legendColor: HX.marron, legendFontFace: "+mn-lt", legendFontSize: 10,
    showTitle: true, title: "Acierto balanceado, sin y con la fase del halving",
  }));
  big(s, 6.8, 1.9, 2.65, "+4 a +5", "puntos en validación", K.terra, 34);
  big(s, 6.8, 3.4, 2.65, "No significativo", "en el test", K.marron2, 26);
}

// 26 POR QUÉ FALLAN
{
  const s = slide("BLANCO", "6 · Resultados", "Por qué", "fallan", "El mercado se calmó y las redes casi siempre dicen “lateral”.",
    "Las redes aprendieron con un mercado más agitado. Ahora la volatilidad bajó de 65% a 42%. Dicen 'lateral' el 71% de los días, que es su forma de decir 'no sé': aciertan los laterales y fallan justo las semanas que se mueven, que suelen venir de noticias.");
  s.addChart(pres.charts.BAR, [{ name: "Volatilidad anual", labels: ["2013-2020", "2020-2024", "Ciclo actual"], values: [65, 58, 42] }], chartBase({
    x: 0.45, y: 1.75, w: 4.3, h: 3.1, barDir: "col", chartColors: [HX.tan, HX.medio, HX.terra], barGapWidthPct: 60,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0"%"', valAxisHidden: true, valGridLine: { style: "none" }, valAxisMinVal: 0, valAxisMaxVal: 80,
    showTitle: true, title: "El mercado se calmó: volatilidad anual (mediana)",
  }));
  big(s, 5.2, 1.8, 4.2, "71%", "de los días las redes dicen “lateral”", K.terra, 40);
  big(s, 5.2, 3.3, 4.2, "77% vs 12%", "aciertan las semanas quietas, no las de movimientos grandes", K.terra, 32);
}

// 27 LO QUE NO FUNCIONÓ
{
  const s = slide("BLANCO", "6 · Resultados", "Lo que", "no funcionó", "Más datos y redes más grandes no mejoraron.",
    "Documentamos lo que probamos y sacamos. Ninguno mejoró en validación, así que no entraron al examen final.");
  filas(s, [["Velas semanales", "una vela por semana en vez de 7 diarias"], ["Sumar 30 acciones de EE.UU.", "más datos para entrenar (112.502 ejemplos)"], ["Sumar otras criptos", "ETH, LTC y XRP"], ["Reentrenar cada 3 meses", "para adaptarse al mercado"], ["Red híbrida CNN-LSTM", "combinar foto y secuencia"], ["ResNet-18", "red gigante de imágenes ya entrenada"], ["Ensamble", "dos modelos que votan"], ["Ajustar hiperparámetros", "ninguna combinación superó a la estándar"]], 1.85, 0.4, [3.0, 5.8]);
}

// 28 HIPÓTESIS
{
  const s = slide("BLANCO", "7 · Cierre", "Las", "hipótesis", "5 respaldadas, 3 con indicios, 7 refutadas.",
    "Lo descriptivo se sostiene: hay patrones, la planilla funciona en Bitcoin y el halving deja huella. Lo predictivo no llega: ningún modelo pasa la prueba con la corrección. Refutar una hipótesis no es un fracaso si el experimento está bien diseñado.");
  const H = [["Patrones de los libros", "REFUTADA"], ["Planilla del profe", "RESPALDADA"], ["Fase del halving (descriptiva)", "RESPALDADA"], ["Familias de la máquina", "RESPALDADA"], ["Reglas simples y Monte Carlo", "INDICIO"], ["Regresión logística", "REFUTADA"], ["CNN", "INDICIO"], ["LSTM", "REFUTADA"], ["Foto vs secuencia", "REFUTADA"], ["Ventana", "RESPALDADA"], ["Hiperparámetros", "REFUTADA"], ["Fase del halving como variable", "RESPALDADA"], ["Pre-entrenados", "INDICIO"], ["Ensamble", "REFUTADA"], ["Más datos", "REFUTADA"]];
  H.forEach(([h, v], i) => {
    const col = i < 8 ? 0 : 1, row = i < 8 ? i : i - 8, x = 0.55 + col * 4.6, y = 1.9 + row * 0.38;
    s.addText([{ text: "H" + (i + 1) + "  ", options: { fontFace: DISPLAY, color: HX.terra, fontSize: 12 } }, { text: h, options: { color: HX.marron } }], { isTextBox: true, x, y, w: 2.95, h: 0.32, fontFace: SANS, fontSize: 12, margin: 0, valign: "middle" });
    s.addText(v, { isTextBox: true, x: x + 3.0, y, w: 1.35, h: 0.32, fontFace: SANS, fontSize: 10, bold: true, charSpacing: 1, margin: 0, valign: "middle", color: v === "RESPALDADA" ? HX.verde : v === "INDICIO" ? HX.medio : HX.rojo });
  });
}

// 29 LIMITACIONES
{
  const s = slide("TERRA", "7 · Cierre", "", "Limitaciones", null,
    "Como las semanas se solapan, 952 días son unas 136 semanas independientes: poca potencia. 'No significativo' quiere decir que no lo pudimos demostrar, no que seguro no existe.");
  [["136 semanas", "independientes en el test: poca potencia"], ["Un solo ciclo", "de test, y en ese ciclo el mercado cambió"], ["Kronos", "puede haber visto estos datos al entrenarse"], ["Sin costos", "de comisiones en la inversión simulada"]].forEach(([a, b], i) => {
    const col = i % 2, row = Math.floor(i / 2), x = 0.9 + col * 4.3, y = 1.75 + row * 1.15;
    T(s, a, { x, y, w: 4.0, h: 0.5, fontFace: DISPLAY, fontSize: 26, color: K.blanco });
    T(s, b, { x, y: y + 0.5, w: 4.0, h: 0.4, fontSize: 15, color: K.marron });
  });
  T(s, "“No significativo” = no lo pudimos demostrar, no “seguro que no existe”.", { x: 0.9, y: 4.35, w: 8.2, h: 0.4, fontSize: 15, color: K.marron });
}

// 30 CONCLUSIÓN
{
  const s = slide("TERRA", "7 · Cierre", "", "Conclusión", null,
    "Respuesta a la pregunta: las velas de Bitcoin muestran inercia de corto plazo que se fue apagando y un ciclo de 4 años. Pero la semana siguiente del ciclo actual no estaba anunciada en las velas. Coincide con la bibliografía de mercados eficientes. Gracias; abrimos a preguntas.");
  T(s, "Las velas de Bitcoin cuentan su historia,", { x: 0.9, y: 1.55, w: 8.2, h: 0.55, fontSize: 24, color: K.marron, align: "center" });
  T(s, "pero no anticipan la semana siguiente.", { x: 0.9, y: 2.1, w: 8.2, h: 0.75, fontFace: DISPLAY, fontSize: 36, color: K.blanco, align: "center" });
  [["Sí hay", "inercia de corto plazo que se apaga · un ciclo de 4 años, cada vez más chico"], ["No hay", "un modelo que le gane al azar con la prueba estadística"]].forEach(([a, b], i) => {
    const y = 3.15 + i * 0.6;
    T(s, a, { x: 0.9, y, w: 1.8, h: 0.5, fontFace: DISPLAY, fontSize: 18, color: K.blanco, valign: "middle" });
    T(s, b, { x: 2.7, y, w: 6.4, h: 0.5, fontSize: 14, color: K.marron, valign: "middle" });
  });
  T(s, "Coincide con Fama (1970) y Urquhart (2016).", { x: 0.9, y: 4.5, w: 8.2, h: 0.3, fontSize: 13, color: K.marron, align: "center" });
}

(async () => {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("ok", OUT);
})();
