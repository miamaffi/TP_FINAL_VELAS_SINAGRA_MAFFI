# Propuesta: rigor metodológico (3ª ronda de feedback, Nicolás Araujo, 3-dic-2026)

## Por qué

Los profesores avisaron que se evalúa sobre todo la **metodología**: hipótesis falsables por experimento, benchmarks adecuados (clase mayoritaria, persistencia, estrategias simples antes de los modelos complejos), diseño riguroso (justificar datos, partición, variables, arquitectura e hiperparámetros, sin leakage) y análisis crítico. También fijaron una expectativa realista: +2-3 puntos de accuracy sobre la clase mayoritaria ya es interesante. Al notebook le faltaban hipótesis con criterio de respaldo/refutación, un modelo de ML simple entre las reglas y las redes, ajuste medido de hiperparámetros, el experimento con/sin fase del halving y un intento honesto de ensamble.

## Qué cambia

- **Sección 1:** tabla de 15 hipótesis falsables (H1-H15) con qué las respalda y qué las refuta, escrita antes de correr. Criterio predictivo único: accuracy en test ≥ clase mayoritaria (de train) + 2 puntos **y** balanced accuracy con p Holm < 0,05; una sola condición = "indicio". Criterio de diseño: se adopta un cambio solo si mejora más de un desvío entre semillas en validación.
- **7.2:** p-valor por desplazamiento para la pregunta de la planilla del profe (H2).
- **8.3 (nuevo):** regresión logística con las variables de la planilla, C elegido en validación, coeficientes interpretados (H6).
- **9.5 y 10.5 (nuevos):** búsqueda de hiperparámetros en validación (CNN: tasa de aprendizaje × dropout; LSTM: tasa × memoria), regla de un desvío contra la configuración estándar (H11). Las CNN/LSTM finales y los descartes usan lo elegido.
- **10.7 (nuevo):** fase del halving (seno/coseno) como canales extra en la CNN y como 2 features extra en la LSTM; si supera el ruido en validación rinde el examen, si no va a descartes (H12).
- **11:** Kronos y Chronos-2 corren también sobre validación (día por medio). **11.5 (nuevo):** ensamble "si coinciden esa clase, si no lateral", elegido automáticamente en validación entre todos los pares (H14).
- **12.2:** nuevos candidatos (logística, ensamble, versiones con halving si se adoptan) y columna "vs clase mayoritaria (puntos)".
- **15.1 y 15.2 (nuevos):** veredicto automático de cada hipótesis y tabla de limitaciones (test mirado en corridas anteriores, contaminación de pre-entrenados, solapamiento ≈ 134 semanas independientes, poca potencia, 3 ciclos, cambio de régimen, un solo activo).
- **Fuera de este change:** renombrar baselines ("Siempre sube" → clase mayoritaria, "Inercia" → persistencia), README y subir el notebook ejecutado.
