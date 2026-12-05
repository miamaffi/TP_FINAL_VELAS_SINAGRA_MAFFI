// Informe completo del TP (brief + desarrollo con figuras). Salida: informe/Informe_TP_Velas_Bitcoin_completo.docx
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, HeadingLevel, BorderStyle, PageBreak, Footer, PageNumber, TableOfContents, LevelFormat,
} = require("docx");

const RES = "/Users/miamaffi/Desktop/VELAS/resultados/";
const OUT = "/Users/miamaffi/Desktop/VELAS/informe/Informe_TP_Velas_Bitcoin_completo.docx";
const TERRA = "A8402E", MARRON = "4A2416", GRIS = "6B5A50";
const FONT = "Calibri";
const W = 9638; // ancho útil A4 con márgenes de 2 cm (DXA)

// texto con **negrita** e *itálica*
function runs(t, base = {}) {
  const out = [];
  t.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).forEach((s) => {
    if (!s) return;
    if (s.startsWith("**")) out.push(new TextRun({ text: s.slice(2, -2), bold: true, ...base }));
    else if (s.startsWith("*")) out.push(new TextRun({ text: s.slice(1, -1), italics: true, ...base }));
    else out.push(new TextRun({ text: s, ...base }));
  });
  return out;
}
const P = (t, o = {}) => new Paragraph({ children: runs(t), alignment: AlignmentType.JUSTIFIED, spacing: { after: 140, line: 288 }, ...o });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
let nfig = 0, ntab = 0;
function fig(file, widthIn, caption, src) {
  const path = src || RES + file;
  const b = fs.readFileSync(path);
  const pw = b.readUInt32BE(16), ph = b.readUInt32BE(20);
  const w = Math.round(widthIn * 96), h = Math.round((w * ph) / pw);
  nfig++;
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 }, keepNext: true,
      children: [new ImageRun({ type: "png", data: b, transformation: { width: w, height: h }, altText: { title: caption, description: caption, name: file } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 220 }, children: runs(`**Figura ${nfig}.** ${caption}`, { size: 18, color: GRIS }) }),
  ];
}
const border = { style: BorderStyle.SINGLE, size: 4, color: "D9CBB8" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(head, rows, widths, caption, opts = {}) {
  const tot = widths.reduce((a, b) => a + b, 0);
  const ws = widths.map((x) => Math.round((x * W) / tot));
  ws[ws.length - 1] += W - ws.reduce((a, b) => a + b, 0);
  const cell = (t, i, isHead, fill, last) => new TableCell({
    borders, width: { size: ws[i], type: WidthType.DXA }, margins: { top: 50, bottom: 50, left: 90, right: 90 },
    shading: isHead ? { fill: "F2E3B3", type: ShadingType.CLEAR, color: "auto" } : fill ? { fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
    children: [new Paragraph({ keepNext: !last, keepLines: true, alignment: i > 0 && opts.right && opts.right.includes(i) ? AlignmentType.RIGHT : AlignmentType.LEFT, children: runs(String(t), { size: 18, bold: isHead }) })],
  });
  ntab++;
  return [
    new Paragraph({ spacing: { before: 120, after: 60 }, keepNext: true, children: runs(`**Tabla ${ntab}.** ${caption}`, { size: 18, color: GRIS }) }),
    new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: ws,
      rows: [new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, i, true)) }),
        ...rows.map((r, k) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, i, false, opts.fill && opts.fill(r, i), k === rows.length - 1)) }))] }),
    new Paragraph({ spacing: { after: 160 }, children: [] }),
  ];
}
const verdictFill = (r, i) => (i === 2 ? ({ RESPALDADA: "E5F4E4", INDICIO: "F9EEDA", REFUTADA: "FBEBEB" }[r[2]]) : undefined);

// =====================================================================
const C = [];

// PORTADA / ENCABEZADO
C.push(new Paragraph({ alignment: AlignmentType.LEFT, spacing: { after: 80 }, children: [new TextRun({ text: "¿Qué patrones de velas esconde Bitcoin?", bold: true, size: 44, color: MARRON, font: FONT })] }));
C.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: "Velas japonesas y Deep Learning sobre Bitcoin (BTC/USD, 2011-2026)", size: 26, color: TERRA, font: FONT })] }));
C.push(new Paragraph({ spacing: { after: 360 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: TERRA, space: 6 } }, children: [new TextRun({ text: "Mia Maffi y Francisco Sinagra · diciembre de 2026", size: 20, color: GRIS, font: FONT })] }));

// ---------------- BRIEF ----------------
C.push(H1("Resumen ejecutivo"));
C.push(P("**Pregunta.** El análisis técnico sostiene que la forma de las velas japonesas anticipa el precio. Pusimos a prueba esa idea en Bitcoin con dos preguntas: qué patrones esconden sus velas y si alcanzan para anticipar si el precio subirá, bajará o quedará lateral la semana siguiente. Antes de cada experimento escribimos una hipótesis falsable (H1 a H15)."));
C.push(P("**Cómo lo hicimos.** Armamos una base propia con 134.100 velas horarias de Bitstamp (2011-2026), agregadas en 5.588 velas diarias. El objetivo es el retorno a siete días medido en volatilidades recientes, dividido en tres clases parejas. Separamos el tiempo por ciclos de halving, con un embargo de siete días: entrenamiento 2013-2020, validación 2020-2024 y test en el ciclo actual (952 días). Todas las decisiones se tomaron en validación y el test se miró una sola vez, con p-valores que respetan la autocorrelación y corrección de Holm por comparaciones múltiples. La vara fue la clase mayoritaria del entrenamiento (\"sube\"), que acierta 32,4% en el test."));
C.push(P("**Qué encontramos.** (1) De 17 patrones evaluados, cinco fueron reales con todo el historial, pero cuatro se apagaron en el ciclo actual; el único vigente es una familia descubierta por la máquina: una semana en bajada que cierra con una vela roja fuerte. (2) La regla de la planilla de la cátedra funciona en Bitcoin (32% contra 27%, p = 0,005) y no en Eli Lilly. (3) El ciclo de halving deja huella a escala de años. (4) Para predecir la semana, el mejor modelo fue un Monte Carlo sobre el último año (38,6%, +6,2 puntos), seguido por Kronos (37,0%) y la CNN (35,5%); con la corrección, ninguno es significativo (el mejor queda en p = 0,09). (5) Darle a las redes la fase del halving mejoró la validación en 4 a 5 puntos, pero la mejora no se sostuvo en el test."));
C.push(P("**Conclusión.** Las velas de Bitcoin esconden inercia de corto plazo, cada vez más débil, y un ciclo de cuatro años; pero no anticipan la semana siguiente con significancia estadística, en línea con la hipótesis de mercados eficientes. De las 15 hipótesis, cinco quedaron respaldadas, tres mostraron indicios y siete fueron refutadas. La causa principal es un cambio de mercado: la volatilidad cayó de 65% a 42% y lo aprendido en ciclos anteriores dejó de valer."));
C.push(new Paragraph({ children: [new PageBreak()] }));

// ---------------- 1 INTRODUCCIÓN ----------------
C.push(H1("1. Introducción y pregunta"));
C.push(P("La consigna del trabajo es buscar patrones de velas que se repitan y den visibilidad sobre lo que puede pasar: mirando solo las velas, ¿el activo dice si va a subir, bajar o detenerse? Elegimos Bitcoin y partimos la consigna en dos preguntas. La primera es descriptiva: **¿qué patrones de velas esconde Bitcoin?** La segunda es comprobable: **con lo aprendido en ciclos anteriores, ¿se podía anticipar si la semana siguiente del ciclo actual sube, baja o queda lateral?**"));
C.push(P("Siguiendo el pedido de la cátedra, cada experimento tiene una hipótesis falsable: qué resultado la respalda y cuál la refuta. Para las hipótesis predictivas fijamos un criterio antes de mirar el test: un modelo \"anticipa\" algo si supera a la clase mayoritaria por al menos dos puntos de accuracy **y** su p-valor corregido es menor a 0,05; si cumple solo una de las dos condiciones, lo llamamos *indicio*. Para las decisiones de diseño (ventana, hiperparámetros, variables extra), un cambio se adopta solo si mejora la validación en más de un desvío entre semillas. Refutar una hipótesis no es un fracaso si el experimento está bien diseñado."));

// ---------------- 2 BITCOIN ----------------
C.push(H1("2. Bitcoin: contexto y por qué lo elegimos"));
C.push(P("Bitcoin es dinero digital sin banco central: las transacciones quedan en un registro público (la blockchain) que mantienen los mineros a cambio de una recompensa. Su oferta es finita, con un máximo de 21 millones de unidades, y cada 210.000 bloques (unos cuatro años) la recompensa se divide por dos. Ese evento, el **halving**, ocurrió en 2012, 2016, 2020 y 2024. Es un shock de oferta programado y conocido de antemano, por lo que usar sus fechas como variable no implica mirar el futuro."));
C.push(...fig("04_1_panorama_halvings.png", 6.3, "Precio semanal de Bitcoin en escala logarítmica, con los cuatro halvings."));
C.push(P("Comparamos Bitcoin con otros siete activos en el mismo período (noviembre de 2017 a diciembre de 2026). Tres rasgos lo hacen buen candidato para estudiar velas: se mueve mucho (volatilidad anual de 67%, contra una mediana de 21% en los mercados tradicionales), opera todos los días (365 velas por año contra 252) y nunca abre con salto, porque no cierra: cada vela empieza donde terminó la anterior y contiene toda la información del día. Además, el resto de las criptomonedas se mueve con él (correlación mediana 0,73)."));
C.push(...table(["Activo", "Rend. anual", "Volatilidad", "Peor caída", "Velas/año", "Días con salto", "Correl. BTC"], [
  ["Bitcoin", "22,6%", "66,8%", "−83%", "365", "0%", "1,00"], ["Ethereum", "19,5%", "84,5%", "−94%", "365", "1%", "0,80"],
  ["Litecoin", "−5,1%", "91,7%", "−94%", "365", "2%", "0,73"], ["Ripple", "16,2%", "104,8%", "−96%", "365", "2%", "0,57"],
  ["S&P 500", "12,1%", "19,1%", "−34%", "252", "23%", "0,31"], ["Nasdaq", "15,1%", "23,5%", "−36%", "252", "43%", "0,33"],
  ["Oro", "12,8%", "17,8%", "−34%", "252", "15%", "0,11"], ["Eli Lilly", "38,6%", "31,4%", "−35%", "252", "39%", "0,10"],
], [2.2, 1.3, 1.3, 1.3, 1.1, 1.4, 1.2], "Benchmark de ocho activos con velas diarias, noviembre de 2017 a diciembre de 2026.", { right: [1, 2, 3, 4, 5, 6] }));
C.push(P("La historia del precio está marcada por grandes movimientos: detectamos 17 tramos en que el precio se duplicó o se cortó a la mitad (8 subidas y 9 caídas), casi todos asociados a noticias (quiebras de exchanges, regulaciones en China, los ETF, la Reserva Federal). De 18 eventos relevantes, 13 fueron seguidos por una semana extrema. Esta primera observación anticipa una de las conclusiones: los movimientos más grandes vienen de afuera de las velas."));
C.push(...fig("04_3_linea_de_tiempo.png", 6.3, "Línea de tiempo de eventos y su efecto en el precio."));

// ---------------- 3 DATOS ----------------
C.push(H1("3. Construcción de la base de datos"));
C.push(P("No usamos un archivo armado: descargamos las velas de una hora desde la API pública de Bitstamp (desde agosto de 2011), las limpiamos (zona horaria UTC, duplicados, velas imposibles, huecos) y las agregamos en velas de 4 horas, diarias y semanales. El resultado son **134.100 velas horarias y 5.588 diarias** hasta el 4 de diciembre de 2026. La validación fue doble: contra la diaria oficial de Bitstamp la diferencia mediana del cierre es 0,0% en 5.555 días, y contra Coinbase, otro exchange, es 0,025% en 4.156 días, una diferencia normal entre mercados distintos."));
C.push(P("Dos decisiones se justifican por los datos. Primero, entrenamos desde 2013: en 2011 solo el 10% de las horas tuvo operaciones y en 2012 el 63%, contra prácticamente el 100% desde 2014. Segundo, trabajamos con velas diarias, como pidió la cátedra: las semanales son muy pocas para entrenar (unas 800 en total) y las de menos de una hora tienen demasiado ruido. Como anécdota, la base registra 107 horas sin operaciones en enero de 2015, cuando Bitstamp suspendió el servicio por un hackeo."));

// ---------------- 4 DISEÑO ----------------
C.push(H1("4. Qué predecimos y cómo lo evaluamos"));
C.push(H2("4.1 La variable a predecir"));
C.push(P("Para cada día calculamos el retorno de los siete días siguientes y lo dividimos por la volatilidad de los últimos 30 días: **z = retorno a 7 días / (volatilidad diaria × √7)**. Dividir por la volatilidad es necesario porque un +3% no significa lo mismo en un mes tranquilo que en uno agitado. Después cortamos z en tres clases con un umbral k calibrado solo con el entrenamiento para que cada clase tenga cerca de un tercio de los días: con k = 0,38, el día es *sube* si z > 0,38, *baja* si z < −0,38 y *lateral* en el medio. Así, tirar un dado acierta 33%. Por ejemplo, el 6 de octubre de 2025 el cierre fue de US$ 124.728 y siete días después de US$ 115.265 (−7,6%); con una volatilidad reciente de 3,8%, z = −2,06 y el día es *baja*."));
C.push(...fig("06_respuesta_de_cada_dia.png", 6.0, "La respuesta de cada día (sube, lateral o baja) a lo largo de la historia."));
C.push(H2("4.2 División temporal sin fugas de información"));
C.push(P("Separamos los datos por fecha, usando los halvings como bordes: **entrenamiento** de 2013 a mayo de 2020 (2.680 días), **validación** de mayo de 2020 a abril de 2024 (1.433 días) y **test** desde el halving del 20 de abril de 2024 (952 días con respuesta conocida). Mezclar días al azar sería hacer trampa: el modelo entrenaría con el 10 de marzo y lo evaluaríamos con el 9. Como la respuesta de cada día mira siete días hacia adelante, dejamos además un embargo de siete días antes de cada corte para que ninguna respuesta cruce de un período a otro. El test es el ciclo actual completo, que ningún modelo vio."));
C.push(...table(["Período", "Fechas", "Días", "Baja", "Lateral", "Sube"], [
  ["Entrenamiento", "2013 → may-2020", "2.680", "738", "893", "1.049"], ["Validación", "may-2020 → abr-2024", "1.433", "370", "556", "507"], ["Test", "abr-2024 → nov-2026", "952", "318", "326", "308"],
], [2, 2.6, 1, 1, 1, 1], "Días por período y clase.", { right: [2, 3, 4, 5] }));
C.push(H2("4.3 Métricas y significancia"));
C.push(P("Reportamos accuracy y balanced accuracy (el promedio del acierto en cada clase, que no premia a quien elige siempre la clase más común). La vara práctica es la **clase mayoritaria del entrenamiento**, \"sube\", que en el test acierta 32,4%; elegir la mayoritaria del test sería usar información del futuro. Como las semanas se solapan, los días consecutivos no son independientes, y un test de permutación común daría p-valores optimistas. Por eso usamos **permutaciones por desplazamiento circular**, que conservan la autocorrelación, intervalos de confianza por **bootstrap en bloques** de 30 días y la **corrección de Holm**, porque al comparar 15 modelos alguno saldría \"significativo\" por azar."));

// ---------------- 5 PATRONES ----------------
C.push(H1("5. Patrones en la historia de Bitcoin"));
C.push(H2("5.1 Patrones clásicos de los manuales"));
C.push(P("Detectamos siete patrones de libro (martillo, estrella fugaz, envolventes alcista y bajista, doji, tres soldados blancos y tres cuervos negros) y medimos cuánto más se mueve la semana siguiente que un día cualquiera, en unidades de volatilidad, en cada período. El martillo, el más famoso, aparece solo 29 veces en 13 años y no se distingue del azar. El único que fue real con todo el historial es **tres soldados blancos** (tres velas verdes seguidas; p corregido 0,017), pero su efecto se apagó: +0,53 en el entrenamiento, +0,31 en validación y −0,11 en el ciclo actual."));
C.push(...fig("07_1_patrones_clasicos.png", 6.4, "Efecto de cada patrón clásico sobre la semana siguiente, por período."));
C.push(H2("5.2 La planilla de la cátedra"));
C.push(P("Replicamos celda por celda la planilla del profesor (diseñada sobre Eli Lilly): calcula un \"sharpe\" de velas como la suma de cuerpos con signo de las tres velas anteriores sobre la suma de sus cuerpos absolutos, y pregunta si, cuando ese valor supera 0,9 (tres velas casi todas verdes), el precio sube más de 3% en las tres ruedas siguientes. En Bitcoin la regla funciona: la probabilidad pasa de 27,0% a 32,0% y la diferencia es significativa (p = 0,005). En Eli Lilly, en cambio, pasa al revés (11,2% contra 9,9%, p = 0,87). Hay que notar que un umbral de 3% no significa lo mismo en un activo que se mueve 67% por año que en uno que se mueve 31%."));
C.push(...table(["Activo", "Días", "P(sube >3%)", "P(sube >3% | sharpe > 0,9)", "Días con sharpe > 0,9", "p-valor"], [
  ["Bitcoin (2013-2026)", "4.831", "27,0%", "32,0%", "769", "0,005"], ["Eli Lilly", "5.262", "11,2%", "9,9%", "893", "0,87"],
], [2.4, 1, 1.4, 2.2, 1.8, 1], "La regla de la planilla aplicada a Bitcoin y a Eli Lilly.", { right: [1, 2, 3, 4, 5] }));
C.push(H2("5.3 El ciclo de halving"));
C.push(P("Alineamos los cuatro ciclos con el día del halving como día cero y el precio de ese día como 1. El primer año después de cada halving fue siempre el mejor, aunque con rendimientos decrecientes: +8190% (2012), +286% (2016), +562% (2020) y +31% (2024). La forma de las velas también depende del año del ciclo (prueba χ², p < 0,001): en el año 1, el 42% de las velas tiene cuerpo verde y el 24% cuerpo rojo, contra 34% y 35% en el año 2. Con tres ciclos completos, esto es una regularidad a escala de años, no una regla para operar la semana."));
C.push(...fig("07_3_ciclos_superpuestos.png", 6.0, "Los cuatro ciclos superpuestos desde el día del halving."));
C.push(H2("5.4 Familias descubiertas por la máquina"));
C.push(P("Además de los patrones de libro, dejamos que un algoritmo de agrupamiento (k-medias) armara familias de semanas parecidas sin mirar el futuro. Eligió diez familias. Juntando clásicos y familias evaluamos 17 patrones; con la corrección de Holm, **cinco son reales con todo el historial**, pero cuatro (tres soldados blancos y las familias F6, F8 y F9, todas ligadas a la inercia) se apagaron en el ciclo actual. Solo una sigue vigente: **F10, una semana en bajada que termina con una vela roja fuerte**, anticipa una semana peor que el promedio en los tres períodos (−0,21, −0,18 y −0,28). En el lenguaje de los manuales, las velas de Bitcoin tenían inercia, y esa inercia se fue debilitando."));
C.push(...fig("07_4_familias.png", 6.6, "La semana típica de cada una de las diez familias encontradas por la máquina."));
C.push(P("Por último, un buscador de \"gemelas\" (un Shazam de velas) compara las velas actuales con todas las ventanas del pasado. Las cinco más parecidas a diciembre de 2026 terminaron entre −3% y +3% a siete días: no apuntan a una dirección clara."));

// ---------------- 6 MODELOS ----------------
C.push(H1("6. Modelos para predecir la semana siguiente"));
C.push(P("Subimos una escalera de complejidad: si un modelo complejo no le gana a uno simple, no aporta nada. Todos se ajustaron con el entrenamiento y se compararon en validación."));
C.push(H2("6.1 Referencias simples, Monte Carlo y regresión logística"));
C.push(P("Las referencias son el azar, decir siempre \"sube\", el martillo, la **inercia o persistencia** (la semana sigue como la anterior) y la **gemela del pasado** (copiar lo que pasó después de la foto más parecida). Agregamos dos simulaciones de **Monte Carlo**, el estándar de la industria: un paseo aleatorio sin memoria y un remuestreo de los retornos diarios del último año. Finalmente, una **regresión logística** con las variables de la planilla (proporciones de cuerpo y mechas, dirección, martillo, sharpe de tres ruedas, retornos recientes y volatilidad), estandarizadas con el entrenamiento y con la regularización C elegida en validación (C = 0,001). Los coeficientes muestran que las variables que más empujan son el retorno de la semana pasada (hacia \"sube\") y la volatilidad reciente (hacia \"lateral\")."));
C.push(...table(["Modelo", "Balanced accuracy en validación"], [
  ["Azar", "0,348"], ["Siempre sube", "0,333"], ["Martillo", "0,335"], ["Inercia (persistencia)", "0,362"], ["Gemela del pasado", "0,343"],
  ["Monte Carlo, paseo aleatorio", "0,345"], ["Monte Carlo, historia del último año", "0,385"], ["Regresión logística", "0,368"],
], [4, 2], "Modelos simples en validación (azar = 0,333).", { right: [1] }));
C.push(H2("6.2 La CNN: aprender de la foto de las velas"));
C.push(P("La red convolucional (CNN) es la que se usa para imágenes. Cada ventana de velas se dibuja como una foto en blanco y negro de 64 píxeles de alto y 3 por vela: vela hueca si sube, rellena si baja, con el volumen abajo. La arquitectura tiene tres bloques convolucionales (16, 32 y 64 filtros) y una capa final con tres salidas; son **42.051 parámetros**, chica a propósito, porque con unas 2.700 fotos una red grande memorizaría. Probamos ventanas de 5, 10, 20, 30 y 60 velas con cinco semillas: todas rinden entre 0,337 y 0,363 en validación, dentro del ruido, y por la regla de un desvío elegimos la más simple, **5 velas**."));
C.push(...fig("09_ejemplos_fotos_por_clase.png", 6.2, "Ejemplos de fotos que ve la CNN para cada clase."));
C.push(H2("6.3 La LSTM: leer las velas una por una"));
C.push(P("La red recurrente LSTM es la más usada para series de tiempo. En vez de una foto recibe una tabla con seis números por vela (retorno, salto de apertura, cuerpo, mecha superior, mecha inferior y volumen), expresados en unidades de volatilidad para que una vela de 2014 y una de 2025 sean comparables, y los lee en orden actualizando una memoria. Tiene 5.219 parámetros y se entrena igual que la CNN para que la comparación sea justa. En la prueba de ventana, **10 velas** rindió 0,389 y la de 5 quedó más de un desvío abajo. En validación, la LSTM fue mejor que la CNN (0,392 contra 0,361)."));
C.push(...fig("10_prueba_ventana_cnn_vs_lstm.png", 5.2, "Prueba de ventana en validación: CNN contra LSTM, con el desvío entre semillas."));
C.push(H2("6.4 Hiperparámetros"));
C.push(P("Buscamos la tasa de aprendizaje y el dropout de la CNN (6 combinaciones) y la tasa de aprendizaje y el tamaño de memoria de la LSTM (9 combinaciones), con cinco semillas cada una. Ninguna combinación superó a la estándar por más de un desvío (la mejor CNN mejoraba 0,002 y la mejor LSTM, menos de 0,001), así que se mantuvieron los valores estándar: tasa 0,001 con dropout 0,5 para la CNN y memoria 32 para la LSTM."));
C.push(H2("6.5 La fase del halving como variable"));
C.push(P("Si el ciclo de cuatro años deja huella, quizás ayude decirle a la red en qué momento del ciclo está. Agregamos la fase del halving como seno y coseno (como las agujas de un reloj, para que el final de un ciclo quede cerca del comienzo del siguiente): dos canales extra en la foto de la CNN y dos variables extra en la LSTM. En validación la mejora fue clara y superó el ruido: **la CNN pasó de 0,355 a 0,403 y la LSTM de 0,389 a 0,426**. Por la regla de diseño, ambas versiones entraron al examen final."));
C.push(...fig("10_7_con_y_sin_halving.png", 4.8, "Balanced accuracy en validación con y sin la fase del halving."));
C.push(H2("6.6 Modelos preentrenados y ensamble"));
C.push(P("Como rivales usamos dos modelos fundacionales sin ajustarlos: **Kronos-small**, entrenado con más de 12.000 millones de velas de 45 exchanges, y **Chronos-2**, de Amazon, para series de tiempo en general. Cada uno pronostica el precio a siete días y lo pasamos por la misma regla de z y k. Como no sabemos con qué fechas se entrenaron, también los evaluamos en un *examen limpio* posterior a su publicación (desde noviembre de 2025, 392 días): Kronos rinde 0,363 y Chronos-2 0,331, parecido a todo el test, así que no hay señales de contaminación."));
C.push(P("El **ensamble** combina dos modelos: si coinciden, se queda con esa clase; si no, dice \"lateral\". Para no elegir mirando el test, el par se eligió automáticamente en validación entre los 21 posibles. Ganó **LSTM + Inercia** (0,393), que ni siquiera superó a la LSTM sola (0,401)."));

// ---------------- 7 RESULTADOS ----------------
C.push(H1("7. Resultados en el test"));
C.push(P("El examen final son los 952 días del ciclo actual (20 de abril de 2024 a 27 de noviembre de 2026), con clases casi parejas (sube 32%, baja 33%, lateral 34%). La Tabla 5 y la Figura 10 resumen el resultado de los 15 candidatos."));
C.push(...table(["Modelo", "Tipo", "Accuracy", "vs vara (pts)", "Bal. acc.", "p", "p Holm"], [
  ["Monte Carlo (historia del último año)", "Simulación", "38,6%", "+6,2", "0,390", "0,006", "0,09"],
  ["Kronos", "Preentrenado", "37,0%", "+4,6", "0,370", "0,150", "1,00"],
  ["CNN", "Red propia", "35,5%", "+3,2", "0,350", "0,139", "1,00"],
  ["CNN + halving", "Red propia", "35,2%", "+2,8", "0,355", "0,259", "1,00"],
  ["Chronos-2", "Preentrenado", "34,7%", "+2,3", "0,338", "0,269", "1,00"],
  ["Inercia", "Referencia", "34,6%", "+2,2", "0,345", "0,275", "1,00"],
  ["LSTM + halving", "Red propia", "34,6%", "+2,2", "0,345", "0,351", "1,00"],
  ["Martillo", "Referencia", "34,2%", "+1,9", "0,333", "0,590", "1,00"],
  ["Gemela del pasado", "Referencia", "33,9%", "+1,6", "0,340", "0,319", "1,00"],
  ["Regresión logística", "ML simple", "32,6%", "+0,2", "0,329", "0,550", "1,00"],
  ["Siempre sube (la vara)", "Referencia", "32,4%", "0,0", "0,333", "1,000", "1,00"],
  ["Azar", "Referencia", "31,9%", "−0,4", "0,319", "0,823", "1,00"],
  ["Monte Carlo (paseo aleatorio)", "Simulación", "31,1%", "−1,3", "0,315", "0,915", "1,00"],
  ["LSTM", "Red propia", "30,5%", "−1,9", "0,300", "0,928", "1,00"],
  ["Ensamble LSTM + Inercia", "Ensamble", "30,4%", "−2,0", "0,298", "1,000", "1,00"],
], [3.4, 1.5, 1.1, 1.1, 1, 0.9, 0.9], "Resultados en el test, ordenados por accuracy. La vara es decir siempre \"sube\" (32,4%).", { right: [2, 3, 4, 5, 6] }));
C.push(...fig("12_2_resultados_test.png", 6.2, "Balanced accuracy en el test con intervalo de confianza del 95%; la línea roja es el azar.", "12_2_crop.png"));
C.push(P("**Ningún modelo supera la prueba estadística.** El más cercano es el Monte Carlo sobre el último año: +6,2 puntos sobre la vara y p = 0,006 sin corregir, pero 0,09 después de la corrección. Kronos (+4,6) y la CNN (+3,2) superan la vara por más de dos puntos sin significancia, por lo que cuentan como indicios. La regresión logística queda igual que la vara, y la LSTM y el ensamble quedan por debajo. Las versiones con la fase del halving, que habían mejorado 4 a 5 puntos en validación, no lo sostuvieron: la CNN + halving rinde casi igual que la CNN y la LSTM + halving mejora a la LSTM, pero sin significancia."));
C.push(P("La calibración de las probabilidades cuenta la misma historia. Con el puntaje de Brier (más bajo es mejor), asignar un tercio a cada clase da 0,6667; solo el Monte Carlo histórico lo mejora (0,6613), mientras que la CNN (0,6719), la regresión logística (0,6716) y la LSTM (0,6804) dan probabilidades peores que no saber nada."));
C.push(P("También simulamos una inversión de US$ 1.000 desde el día del halving, comprando solo cuando el modelo dice \"sube\". Comprar y mantener terminó en US$ 912, la CNN en 1.067, Kronos en 1.608 y el Monte Carlo histórico en 1.641; pero el azar terminó en 1.288 y la gemela del pasado en 1.851. Si elegir al azar le gana a comprar y mantener, estas ganancias son ruido y no evidencia, y no las usamos para sacar conclusiones."));

// ---------------- 8 ERRORES ----------------
C.push(H1("8. Por qué se equivocan los modelos"));
C.push(P("El análisis de errores muestra tres causas. La primera es un **cambio de mercado**: la volatilidad anual mediana pasó de 65% en el entrenamiento a 58% en validación y 42% en el test, y el movimiento semanal típico bajó de 6,1% a 3,5%. Las redes aprendieron con un Bitcoin más agitado, y eso explica que la LSTM pasara de ser la mejor en validación a la peor en el test. De hecho, las dos redes aciertan más en las semanas agitadas (CNN 42,5%, LSTM 38,7%) que en las tranquilas (29,3% y 24,6%)."));
C.push(...fig("13_4_cambio_de_mercado.png", 6.4, "Izquierda: volatilidad en cada período. Derecha: acierto en el test según la volatilidad del momento."));
C.push(P("La segunda es que **las redes casi siempre dicen \"lateral\"** (el 71% de los días, tanto la CNN como la LSTM), que es su forma de decir \"no sé\". Por eso aciertan el 77% de los laterales claros pero solo el 12% de los movimientos enormes. Además, su confianza no sirve como guía: la CNN acierta más cuando está poco segura (39,5%) que cuando está muy segura (33,6%)."));
C.push(P("La tercera es que **los movimientos grandes vienen de noticias**. En las diez semanas más extremas del test (entre −26% y +31%), la CNN acertó una y la LSTM dos. En la caída de octubre de 2025, que llevó el precio a la mitad, Kronos dijo \"baja\" en 5 de los primeros 7 días, la LSTM en 1 y la CNN en ninguno."));
C.push(...fig("13_5_sorpresas.png", 5.4, "Acierto según el tamaño del movimiento siguiente."));

// ---------------- 9 DESCARTES ----------------
C.push(H1("9. Lo que probamos y descartamos"));
C.push(P("Documentamos también lo que no funcionó. Ninguna de estas variantes mejoró a su modelo base en validación, así que no entraron al examen; igual las medimos en el test y ninguna es significativa (p corregido de 0,46 o más). Llama la atención que sumar 30 acciones líquidas de EE.UU. (112.502 ejemplos, contra 2.680 de Bitcoin) empeoró a las dos redes: más datos de otro mercado no reemplazan datos del mercado propio."));
C.push(...table(["Variante", "Qué se probó", "Validación", "Base"], [
  ["Velas semanales", "una vela por semana en vez de 7 diarias (CNN)", "0,353", "0,347"],
  ["CNN + 30 acciones", "más datos: acciones de EE.UU. 2005-2020", "0,336", "0,361"],
  ["LSTM + 30 acciones", "ídem", "0,358", "0,392"],
  ["CNN + criptos", "más datos: ETH, LTC y XRP", "0,355", "0,361"],
  ["LSTM + criptos", "ídem", "0,370", "0,392"],
  ["Reentrenar cada 3 meses", "adaptarse al mercado (test por bloques: CNN 0,346, LSTM 0,315)", "—", "—"],
  ["CNN-LSTM híbrida", "convolución + recurrente (Livieris et al., 2021)", "0,374", "0,392"],
  ["ResNet-18 (ImageNet)", "red de imágenes gigante ya entrenada", "0,346", "0,361"],
], [2.4, 4.4, 1.1, 1], "Variantes descartadas (balanced accuracy en validación).", { right: [2, 3] }));

// ---------------- 10 HIPÓTESIS ----------------
C.push(H1("10. Veredicto de las hipótesis"));
C.push(...table(["", "Hipótesis", "Veredicto", "Evidencia"], [
  ["H1", "Patrones de los libros", "REFUTADA", "ninguno vigente; tres soldados blancos real hasta 2024"],
  ["H2", "Planilla del profe", "RESPALDADA", "32,0% vs 27,0%, p = 0,005"],
  ["H3", "Fase del halving (descriptiva)", "RESPALDADA", "χ², p < 0,001"],
  ["H4", "Familias de la máquina", "RESPALDADA", "F10 vigente; F6, F8 y F9 apagadas"],
  ["H5", "Reglas simples y Monte Carlo", "INDICIO", "MC historia +6,2 pts, p Holm 0,09"],
  ["H6", "Regresión logística", "REFUTADA", "+0,2 pts, p Holm 1,00"],
  ["H7", "CNN", "INDICIO", "+3,2 pts, p Holm 1,00"],
  ["H8", "LSTM", "REFUTADA", "−1,9 pts"],
  ["H9", "Foto vs secuencia", "REFUTADA", "LSTM mejor en validación, peor en test"],
  ["H10", "Ventana", "RESPALDADA", "CNN 5 velas, LSTM 10"],
  ["H11", "Hiperparámetros", "REFUTADA", "se mantuvo la configuración estándar"],
  ["H12", "Fase del halving como variable", "RESPALDADA", "validación +4,8 (CNN) y +3,7 (LSTM); no se sostuvo en test"],
  ["H13", "Preentrenados", "INDICIO", "Kronos +4,6 pts, p Holm 1,00"],
  ["H14", "Ensamble", "REFUTADA", "no supera a sus componentes; −2,0 pts en test"],
  ["H15", "Más datos", "REFUTADA", "acciones y criptos empeoran en validación"],
], [0.6, 2.9, 1.5, 4.4], "Veredicto de las 15 hipótesis con los números de esta corrida.", { fill: verdictFill }));
C.push(P("El balance es claro: **lo descriptivo se sostiene** (hay patrones, la planilla funciona en Bitcoin y el halving deja huella), **lo predictivo no alcanza** el criterio con la corrección por comparaciones múltiples. H12 merece un comentario: está respaldada según el criterio de diseño, que se evalúa en validación, pero su beneficio no se trasladó al test, lo que la convierte en el ejemplo más claro del cambio de mercado."));

// ---------------- 11 LIMITACIONES ----------------
C.push(H1("11. Limitaciones"));
C.push(P("La limitación más importante es la **potencia estadística**: como las semanas se solapan, 952 días equivalen a unas 136 semanas independientes, y con tan pocas una mejora chica pero real puede no salir significativa. \"No significativo\" quiere decir que no lo pudimos demostrar, no que seguro no exista. Además, el test es un único ciclo, y el mercado cambió en ese ciclo (llegaron los ETF y la volatilidad cayó). Los modelos fundacionales pueden haber visto parte de estos datos al entrenarse, aunque el examen limpio no mostró señales de contaminación. El test también se miró en corridas anteriores del trabajo, lo que puede haber influido en decisiones posteriores. Por último, la inversión simulada no incluye costos de transacción y todo el análisis se hizo sobre un solo par (BTC/USD de Bitstamp)."));

// ---------------- 12 CONCLUSIONES ----------------
C.push(H1("12. Conclusiones y aprendizajes"));
C.push(P("**Respuesta a la pregunta central.** Las velas de Bitcoin esconden sobre todo **inercia de corto plazo**: rachas que tendían a continuar, más fuertes entre 2013 y 2020 y cada vez más débiles. También muestran un **ciclo de cuatro años** visible a escala de años, y grandes movimientos que coinciden con noticias externas."));
C.push(P("**Respuesta a la sub-pregunta.** Con lo aprendido en ciclos anteriores no se podía anticipar la semana siguiente del ciclo actual. Ningún modelo (CNN, LSTM, Monte Carlo, Kronos ni el ensamble) superó la prueba estadística, en línea con la hipótesis de mercados eficientes (Fama, 1970) y con la evidencia de que Bitcoin se volvió más eficiente con el tiempo (Urquhart, 2016)."));
C.push(P("**Aprendizajes.** Primero, el diseño importa más que el modelo: sin división temporal, embargo, p-valores que respeten la autocorrelación y corrección por comparaciones múltiples, varios modelos habrían parecido exitosos. Segundo, los modelos simples son difíciles de superar: un Monte Carlo sobre el último año le ganó a todas las redes. Tercero, lo que funciona en validación puede no funcionar después, como mostró la fase del halving, porque el mercado cambia. Y cuarto, refutar una hipótesis es un resultado: saber que las velas no anticipan la semana es información útil."));

// ---------------- REFERENCIAS ----------------
C.push(H1("Referencias"));
[
  "Chen, J.-H. y Tsai, Y.-C. (2022). Dynamic Deep Convolutional Candlestick Learner. arXiv:2201.08669.",
  "Fama, E. (1970). Efficient Capital Markets: A Review of Theory and Empirical Work. *Journal of Finance*, 25(2), 383-417.",
  "Jiang, J., Kelly, B. y Xiu, D. (2023). (Re-)Imag(in)ing Price Trends. *Journal of Finance*, 78(6), 3193-3249.",
  "Livieris, I. E., Kiriakidou, N., Stavroyiannis, S. y Pintelas, P. (2021). An Advanced CNN-LSTM Model for Cryptocurrency Forecasting. *Electronics*, 10(3), 287.",
  "Marshall, B. R., Young, M. R. y Rose, L. C. (2006). Candlestick technical trading strategies: Can they create value for investors? *Journal of Banking & Finance*, 30(8), 2303-2323.",
  "Nison, S. (1991). *Japanese Candlestick Charting Techniques*. New York Institute of Finance.",
  "Shi, Y. et al. (2026). Kronos: A Foundation Model for the Language of Financial Markets. AAAI 2026 (arXiv:2508.02739).",
  "Urquhart, A. (2016). The inefficiency of Bitcoin. *Economics Letters*, 148, 80-82.",
].forEach((r) => C.push(new Paragraph({ spacing: { after: 100 }, indent: { left: 360, hanging: 360 }, children: runs(r, { size: 20 }) })));

// =====================================================================
const doc = new Document({
  creator: "Mia Maffi y Francisco Sinagra",
  title: "¿Qué patrones de velas esconde Bitcoin?",
  styles: {
    default: { document: { run: { font: FONT, size: 22, color: "222222" } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 30, bold: true, color: TERRA }, paragraph: { spacing: { before: 360, after: 140 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 24, bold: true, color: MARRON }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, right: 1134, bottom: 1134, left: 1134 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: GRIS })] })] }) },
    children: C,
  }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(OUT, b); console.log("ok", OUT, nfig, "figuras", ntab, "tablas"); });
