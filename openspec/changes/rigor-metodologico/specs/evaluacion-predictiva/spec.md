# Spec Delta

## ADDED Requirements

### Requirement: Hipótesis falsables por experimento
El notebook SHALL declarar en la sección 1, antes de los resultados, una hipótesis por experimento con el resultado que la respalda y el que la refuta, y SHALL cerrar en la sección 15 con el veredicto de cada una calculado con los números de la corrida.

#### Scenario: Veredicto automático
- **WHEN** termina la corrida
- **THEN** la tabla `15_1_veredicto_hipotesis` muestra H1-H15 con veredicto RESPALDADA, INDICIO o REFUTADA y la evidencia numérica

### Requirement: Comparación contra la clase mayoritaria
La tabla del test SHALL mostrar la diferencia de accuracy de cada modelo contra la clase más frecuente del entrenamiento, en puntos porcentuales.

#### Scenario: Clase mayoritaria sin mirar el test
- **WHEN** se calcula la vara práctica
- **THEN** la clase mayoritaria se toma del entrenamiento, nunca del test

### Requirement: Decisiones de diseño medidas en validación
Ventana, hiperparámetros y variables nuevas (fase del halving) SHALL elegirse solo en validación, adoptando un cambio únicamente si supera a la opción estándar por más de un desvío entre repeticiones con semillas distintas.

#### Scenario: Hiperparámetros dentro del ruido
- **WHEN** la mejor combinación supera a la estándar por menos de un desvío
- **THEN** se mantiene la configuración estándar

### Requirement: Ensamble elegido sin mirar el test
El ensamble SHALL elegirse automáticamente en validación entre todos los pares de candidatos, y solo el par elegido SHALL rendir el examen final.

#### Scenario: Pre-entrenados en validación
- **WHEN** un componente del ensamble es un pre-entrenado
- **THEN** se declara que pudo haber visto la validación y se reporta también el examen limpio
