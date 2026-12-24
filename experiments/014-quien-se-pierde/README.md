# 014: ¿Por qué fallan los mundos que nacen con vista?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 013, 42 de 80 mundos `sighted` no llegaron a ser ladrones, aunque empezaban a una mutación. ¿Pierden la vista antes de aprovecharla, o nacen ladrones que se pierden por azar pese a tener ventaja? Las dos causas pueden actuar a la vez.

## Diseño

**Parte A, seguimiento.** Se repiten los 80 mundos `sighted` del 013 hasta el tick 50.000. Son deterministas, y el script comprueba que coinciden con el 013. En cada nacimiento se mira si el genoma conserva el bloque de vista (`experiments/motif.ts`):

- **Listo:** tiene el bloque y le falta solo el `ATTACK`.
- **Armado:** el bloque termina en `ATTACK`.
- **Origen:** nace un armado de un progenitor que no lo era.

**Parte B, ventaja.** En los 42 mundos fallidos, duelo en su sitio (como en el 011) con la población del tick 5.000: 1.000 ticks de asentamiento, a una mitad al azar se le completa el bloque con `ATTACK`, y 10.000 ticks más. 12 semillas por mundo. Armarse da ventaja si la mitad armada gana 10 o más. Solo se evalúan los mundos con al menos un 10 % de listos en ese momento.

## Medida y criterio

Dos contrastes principales, umbral p < 0,025:

1. **Pérdida de la vista:** proporción de listos en el tick 10.000, mundos ladrones (38) frente a fallidos (42). Prueba de permutación del 001, 100.000 rondas. **Predigo** más en los ladrones.
2. **Pérdida por azar:** entre los mundos fallidos evaluables con al menos un origen, en cuántos da ventaja armarse. Binomial bilateral contra la mitad. **Predigo** que en la mayoría.

| Contraste | Resultado | Conclusión |
|---|---|---|
| 1 | Más en ladrones, significativo | Perder pronto la vista reduce las opciones |
| 2 | Mayoría con ventaja, significativo | Nacieron ladrones ventajosos que se perdieron por azar |
| 2 | Minoría con ventaja, significativo | Los ladrones que nacieron no tenían ventaja demostrable |

Sin significación, no concluyente. Los dos pueden cumplirse a la vez.

**Descriptivo:** orígenes por mundo, tick del primero y proporción de listos cada 5.000 ticks.

## Límites conocidos

- Solo se reconoce la vista con la forma exacta del diseño. Otras formas equivalentes cuentan como perdida.
- No se ven los armados que mueren en el mismo tick en que nacen.
- En el duelo, los que ya no están listos no cambian al armarse. Eso diluye la diferencia y juega en contra de la predicción 2.
- El contraste 1 es una correlación, no una intervención. Tres mundos ya eran ladrones antes del tick 20.000, y en ellos algunos listos pueden haberse convertido en armados.

## Piloto

Semillas 9001 a 9004, 50.000 ticks. Nacieron entre 6 y 16 orígenes por mundo, el primero antes del tick 2.200. Los listos bajan del 45-84 % en los primeros 10.000 ticks a entre el 0 % y el 38 % hacia el 35.000. Las predicciones se escribieron después de verlo.

## Ejecución

```sh
node experiments/014-quien-se-pierde/run.ts --list |
  xargs -P 4 -L 1 node --max-old-space-size=256 experiments/014-quien-se-pierde/run.ts
node experiments/014-quien-se-pierde/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Las 80 repeticiones coinciden con el 013. Datos en `results.json`.

1. **Pérdida de la vista.** En el tick 10.000 siguen listos el 61 % en los mundos ladrones y el 23 % en los fallidos (medianas; superioridad 0,66, p = 0,014). **Predicción cumplida.**
2. **Pérdida por azar.** Armarse da ventaja en 13 de los 42 mundos fallidos (p = 0,020, minoría). **Predicción fallida.**

| Descriptivo, primeros 50.000 ticks | Ladrones (38) | Fallidos (42) |
|---|---|---|
| Mundos con algún origen | 38 | 42 |
| Orígenes por mundo (mediana) | 15 | 7 |
| Orígenes en total | 806 | 377 |

## Conclusión

- **Perder pronto la vista va unido a no tener ladrones.** Es una correlación, pero encaja con el 013.
- **La mala suerte sola no explica los fallos.** Según el criterio, los ladrones nacidos en la mayoría de los mundos fallidos no tenían una ventaja demostrable.
- **Nunca faltaron ladrones recién nacidos.** Los 80 mundos tuvieron al menos uno, y hubo 1.183 orígenes en total. Casi todos se pierden.

**Lectura posterior, no prerregistrada:** "no demostrable" no significa "perjudicial". Los armados ganan 338 de los 504 duelos y más de la mitad en 31 de 42 mundos, y en ninguno ganan 2 o menos. Parece haber una ventaja temprana, pero pequeña o muy variable según la semilla.

**Límites que han aparecido:**

- **Armado no equivale a ladrón.** En dos mundos fallidos (13047 y 13072) los armados superan el 50 % sin que el robo llegue al 5 %. Es posible que su bloque no se ejecute.
- **Hay ladrones que no usan mi bloque.** De los 20 mundos ladrones surgidos antes del tick 40.000, en 7 los armados nunca pasan del 5 %. Roban con otra forma de la vista o por otra vía.
