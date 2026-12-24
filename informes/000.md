# 000: Aceptación de la v1

## Criterios, fijados antes de ejecutar

- **Viabilidad:** el ancestro sobrevive 20.000 ticks sin mutación en al menos 9 de 10 semillas (1 a 10).
- **Selección:** tras 100.000 ticks de evolución, 50 organismos al azar compiten contra 50 ancestros durante 10.000 ticks y acaban con más de la mitad de la población en al menos 8 de 10 semillas (1 a 10).
- **Rendimiento:** 100.000 ticks de `run` en menos de 10 minutos.

## Calibración

Semillas 101 a 103, distintas de las de la prueba. El ancestro sobrevivió en las tres, con unos 1.260 organismos y un pico de 2.851 (17 % de las celdas). Los parámetros iniciales de la spec se congelan sin cambios.

## Resultados

Datos por semilla en `results.json`.

| Prueba | Resultado |
|---|---|
| Viabilidad | 10 de 10 |
| Selección | 10 de 10, con el ancestro extinguido en todas |
| Rendimiento | 100.000 ticks en 75 s |

## Controles añadidos después de ver la selección

La revisión señaló que faltaba un control neutral. No estaba previsto al fijar los criterios.

1. **Ancestro contra ancestro, semillas 1 a 10.** El grupo A ganó las 10, algo que por azar ocurre 1 de cada 1.024 veces. Como los evolucionados siempre jugaban como A, podía haber un sesgo.
2. **Lo mismo con 60 semillas nuevas (1001 a 1060).** A ganó 29, con una cuota media del 48,7 % (error estándar 3,0 %). No se aprecia sesgo; lo anterior fue casualidad.
3. **Selección con los lados cambiados.** Los evolucionados, ahora como B, ganaron 10 de 10 y extinguieron otra vez al ancestro.

## Conclusión

Hay selección. En las 70 competiciones neutrales ningún grupo se extinguió, y en las 20 contra evolucionados el ancestro se extinguió siempre.

La deriva es fuerte: entre grupos idénticos, la cuota final fue del 5 % al 96 %. Ganar una sola competición, incluso por mucho, no demuestra nada.

## Observación para el siguiente experimento

El robo ya aparece con `baseline`, y varía mucho: entre el 0,01 % y el 11 % de la energía obtenida, según la semilla (la 2 es la más alta). Comparar escasez y abundancia exigirá bastantes semillas.
