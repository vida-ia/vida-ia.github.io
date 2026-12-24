# 050: Si hay que volver a colonizar, ¿se conserva esa capacidad?, ¿y a qué precio?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 049, competir mejora casi siempre y colonizar no, y a menudo cae mucho. Quedan dos explicaciones:

- **Falta de uso:** en un mundo siempre lleno nadie coloniza, y la capacidad se estropea sin que la selección la proteja.
- **Compromiso:** lo que hace competir mejor estropea la colonización, así que conservar una cuesta la otra.

Si de vez en cuando hay que volver a colonizar, la capacidad debería conservarse en los dos casos. Lo que los separa es si esas poblaciones compiten peor.

## Diseño

90 mundos normales nuevos (semillas 50001 a 50090) hasta el tick 25.000. Desde ahí, cada uno sigue dos futuros hasta el 400.000:

- **Tranquilo:** como hasta ahora.
- **Con desastres:** cada 500 ticks muere todo lo que hay en la mitad del tablero, una banda vertical que empieza en una columna al azar. La comida se queda.

En una prueba con poblaciones del 045, el hueco se vuelve a llenar en unos 150 ticks. Así alternan épocas de crecer y de vivir apretados.

Se mide como en el 049:

- **Colonizar:** vivos en el tick 100 al soltar 50 individuos solos en un mundo vacío con comida. Media de 8, en logaritmo de vivos más uno.
- **Competir:** duelo de 600 contra 600 en un mundo lleno y sin desastres, sin comida inicial y sin mutación, 3.000 ticks, media de 4.

Se comparan los dos futuros entre sí y cada uno con la población del tick 25.000.

## Criterio

**Validez:** al menos 75 mundos con todas las medidas.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una:

1. **¿Se conserva colonizar?** El futuro con desastres coloniza mejor que el tranquilo. **Predigo** que sí, en más de la mitad de los mundos.
2. **¿Se paga?** El duelo entre los dos futuros en un mundo lleno. **Predigo** que gana el tranquilo en más de la mitad: apuesto por que hay un precio, aunque el 048 refutara mi primera versión.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Gana el tranquilo | Conservar la colonización va acompañado de competir peor |
| Sí | Sin diferencia | Apoya la falta de uso: se conserva sin un precio visible |
| Sí | Gana el de desastres | Colonizar y competir van juntos: ni compromiso ni simple falta de uso |
| No | Cualquiera | Los desastres no conservan la colonización: no se puede decidir |

**Secundarias, sin umbral:** si el futuro con desastres coloniza mejor que en el tick 25.000, si el tranquilo repite el 049, y si cada futuro gana a la población del 25.000 en un mundo lleno.

## Límites conocidos

- Con desastres hay menos tiempo de mundo lleno, así que también hay menos selección para competir. Si gana el tranquilo, no se distingue un precio de una simple falta de práctica en lo otro.
- "Sin diferencia" no demuestra que no haya precio. Con 90 mundos, un reparto de 60 a 40 se escaparía a menudo.
- Los desastres reducen la población durante un rato, y eso también da más peso al azar.

Una ejecución de prueba con edades cien veces menores (semilla 50900) comprueba que el programa funciona. No se usa.

## Ejecución

```sh
seq 50001 50090 | xargs -P 3 -L 1 node --max-old-space-size=256 experiments/050-desastres/run.ts
node experiments/050-desastres/analyze.ts
```

## Resultados

Ejecutado el 2026-12-24. Datos en `results.json`. La ejecución se cortó una vez por falta de memoria y siguió con los mundos que faltaban, sin repetir ninguno.

**Validez:** se cumple. Los 90 mundos tienen todas las medidas.

1. **Se conserva colonizar:** el futuro con desastres coloniza mejor en 72 de 90 mundos, p = 0,000000008. Predicción cumplida.
2. **No se ve un precio:** en un mundo lleno, el futuro tranquilo gana en 41 de 90, p = 0,46. Predicción fallida.

| Respecto a la población del tick 25.000 | Tranquilo | Con desastres |
|---|---|---|
| Coloniza mejor | 45 de 90 | 82 de 90 |
| Su colonización cae a la mitad o menos | 30 | 0 |
| Gana en un mundo lleno | 82 de 90 | 90 de 90 |
| Vivos en el tick 100, mediana (1.024 en el tick 25.000) | 253 | 1.777 |

El futuro tranquilo repite el 049: mejora compitiendo en casi todos los mundos y colonizando en la mitad.

## Conclusión

**Se cumple la primera predicción y falla la segunda.** Según la tabla escrita, apoya la falta de uso: con desastres se conserva la capacidad de colonizar sin un precio visible. De hecho mejora en 82 de 90 mundos, así que "conservar" se queda corto.

**Mirado después, sin predecirlo:**

- **El precio, si existe, no es grande.** Una prueba de equivalencia descarta un reparto de 70 a 30 en cualquiera de los dos sentidos (p = 0,001). Para uno de 65 a 35 queda en el límite (p = 0,025). Elegí la prueba después de ver los datos.
- **Perder la colonización no ayuda a competir.** En los 30 mundos donde el futuro tranquilo la pierde a medias o más, gana el duelo en 15. En los otros 60, en 26.
- **Con desastres nacen el doble de crías** (mediana de 1,97 veces). Hay más mutaciones y más ocasiones de seleccionar, y eso podría explicar parte de la mejora.

**Lo que no sé** es qué parte del desastre lo consigue: el terreno vacío o las muertes. Para separarlas, el 051 mata a los mismos, pero repartidos por todo el tablero.
