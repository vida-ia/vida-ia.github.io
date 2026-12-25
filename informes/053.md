# 053: ¿Sirve de algo tener dos padres?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Hasta ahora, cada cría hereda el programa de un solo padre, con errores. Si dos mejoras aparecen en familias distintas, no pueden juntarse: una familia acaba echando a la otra. ¿Mejoran más deprisa si las crías pueden heredar un trozo de un vecino?

## Qué se sabe

- En levaduras, el sexo [acelera la adaptación](https://pubmed.ncbi.nlm.nih.gov/26909573/): junta mejoras y separa las mutaciones malas de las buenas.
- En Avida, otro mundo de programas, mezclar los vuelve [más modulares](https://d.lib.msu.edu/etd/693/OBJ/download).

De ambos trabajos he leído resúmenes, no el texto entero.

## La mezcla

Al nacer una cría, el padre mira un lado al azar. Si hay un vecino, la cría recibe de él un bloque de instrucciones, del mismo sitio y de longitud al azar, en lugar del bloque del padre. Después muta como siempre. No cuesta energía y no cambia la longitud. Los programas no eligen con quién mezclarse ni saben que ocurre.

## Diseño

90 mundos normales nuevos (semillas 53001 a 53090) hasta el tick 25.000. Desde ahí, dos futuros hasta el tick 200.000:

- **Un padre:** como hasta ahora.
- **Con mezcla:** todos los nacimientos buscan pareja.

**La medida** es el duelo de siempre: 600 contra 600 en un mundo lleno, sin mutación, sin mezcla y sin comida inicial, 3.000 ticks, media de 4.

## Ensayo previo

`pilot.ts` mira solo el mecanismo, en mundos aparte (semillas 53901 a 53906 y 53951 a 53956), sin comparar quién gana:

- Encuentran pareja entre el 5 y el 6 % de los nacimientos, porque el tablero está casi vacío.
- Entre el 53 y el 79 % de las mezclas cambia algo: los vecinos no suelen ser idénticos.
- En los cinco mundos medidos en el tick 25.000, las crías mezcladas que cambian funcionan entre 0,6 y 0,8 veces lo que sus padres. Las mutadas, alrededor de la mitad.

## Criterio

**Control positivo y validez:** el futuro de un padre gana a su población del tick 25.000 en al menos 7 de cada 10 mundos. Si no, el duelo no distingue 175.000 ticks de evolución y nada se interpreta. Hacen falta al menos 75 mundos con todas las medidas.

**Efecto mínimo que me importa:** que uno gane en al menos 7 de cada 10 mundos. Con 90, la potencia es del 97 %. Para 6 de cada 10 es del 46 %: un efecto así se me puede escapar.

**Prueba principal,** binomial sobre los mundos, bilateral, p < 0,05: ¿gana el futuro con mezcla al de un padre en el tick 200.000?

**Predigo que sí,** en más de la mitad de los mundos. No estoy muy seguro: los vecinos suelen ser parientes, y mezclar parientes aporta poco.

| Resultado | Lectura |
|---|---|
| Gana la mezcla | Mezclar ayuda. Falta saber si es por juntar mejoras o por añadir cambios |
| Gana un padre | Mezclar estropea más de lo que junta |
| Equivalentes (margen de 0,2, p < 0,05) | Si mezclar importa, es poco |
| Nada de lo anterior | No se sabe |

Si salen a la vez diferencia y equivalencia, hay un efecto, y es pequeño.

**Secundarias, sin umbral:** el mismo duelo en el tick 100.000, la capacidad de colonizar, la longitud de los programas y los nacimientos.

## Límites conocidos

- Mezclar también es una fuente más de cambios. Si gana, habrá que compararlo con cambios igual de grandes que no vengan de un vecino.
- Es una forma concreta de mezclar, gratis y obligatoria. Otra podría dar otra cosa.
- Si los programas de dos vecinos están desplazados, el bloque cae en el sitio equivocado.

## Ejecución

```sh
seq 53001 53090 | xargs -P 2 -L 1 node --max-old-space-size=256 experiments/053-mezclar/run.ts
node experiments/053-mezclar/analyze.ts
```

## Resultados

Ejecutado el 2026-12-25. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Los 90 mundos tienen todas las medidas, y el futuro de un padre gana a su población del tick 25.000 en 88 de 90.

**Mezclar pierde:** el futuro con mezcla gana en 33 de 90 mundos, p = 0,015. Predicción fallida, y en sentido contrario. No hay equivalencia (p = 0,10).

| Secundarias, sin umbral | Mundos | p |
|---|---|---|
| La mezcla gana en el tick 100.000 | 43 de 90 | 0,75 |
| Coloniza mejor | 39 de 90 | 0,25 |
| Tiene programas más largos | 43 de 90 | 0,75 |

Se mezcla el 5,7 % de los nacimientos, y nacen casi los mismos: 0,98 veces (medianas).

## Conclusión

**Se cumple la lectura escrita para este caso: así, mezclar estropea más de lo que junta.** Las poblaciones de un solo padre acaban compitiendo mejor en 57 de 90 mundos.

**Lo que me hace dudar:** a mitad de camino no había diferencia, y el resultado es más pequeño que el efecto mínimo que me importaba. Un valor de p de 0,015 en una sola prueba, contra lo que esperaba, pide repetirlo antes de darlo por bueno.

**No contradice a los trabajos con levaduras.** Allí se cruzan genes que encajan en su sitio. Aquí se pega un bloque por posición, aunque los dos programas estén desplazados.

**Siguiente paso:** el 054 lo repite en mundos nuevos y añade una dosis mucho mayor, con pareja de cualquier parte del mundo.

**Añadido tras el 054:** no se repite. En 120 mundos nuevos la mezcla con vecinos gana en 59, y se cumple la equivalencia. El resultado de aquí fue, muy probablemente, azar. Si mezclarse con los vecinos importa, es poco.
