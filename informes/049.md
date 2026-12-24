# 049: ¿Colonizar cambia a su aire mientras competir mejora?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

El 048 refutó que colonizar peor sea el precio de competir mejor. Dejó una pista sin predecir: con poca gente, unos descendientes arrancan mucho peor que sus antepasados y otros mejor. Explicación nueva: en un mundo siempre lleno nadie coloniza, así que la selección no cuida esa capacidad y cambia en cualquier dirección, mientras la de competir mejora.

## Diseño

60 mundos normales nuevos (semillas 49001 a 49060) hasta el tick 400.000. Se guarda la población en los ticks 25.000, 50.000, 100.000, 200.000 y 400.000.

**Colonizar** se mide sin rivales: 50 individuos de una sola población en un mundo vacío con comida repartida, sin mutación. Se cuentan los vivos en el tick 100, cuando todavía están creciendo. Media de 8 repeticiones, en logaritmo de vivos más uno.

**Competir** se mide en un mundo lleno: 600 y 600, sin comida inicial y sin mutación, 3.000 ticks, media de 4.

Se comparan 400.000 y 25.000 en las dos cosas. Además, un duelo de 50 contra 50 con comida, visto en el tick 100, media de 8.

## Criterio

**Validez:** al menos 50 mundos con todas las medidas. Y que la de colonizar sea estable: la diferencia calculada con las repeticiones 1 a 4 y con las 5 a 8 debe tener el mismo signo en al menos el 75 % de los mundos.

Dos pruebas principales, bilaterales, umbral p < 0,025 cada una:

1. **Competir mejora en más mundos que colonizar.** Entre los mundos donde solo mejora una de las dos cosas, binomial. **Predigo** que casi siempre es competir.
2. **Colonizar explica el arranque con poca gente.** El lado que crece más a solas es el que va ganando en el tick 100 del duelo de 50 contra 50, binomial. **Predigo** que sí, en más de la mitad de los mundos.

Con la 1 cumplida, el número de mundos donde colonizar mejora decide cómo se lee (binomial, p < 0,05):

| Colonizar mejora en | Lectura |
|---|---|
| Menos de la mitad, significativo | Empeora en general: el compromiso vuelve a ser posible |
| Sin diferencia con la mitad | Compatible con que cambie a su aire |
| Más de la mitad, significativo | También mejora, pero menos: la explicación nueva no sirve |

**Descriptivo:** la capacidad de colonizar en las cinco edades, y cuántas veces cambia de dirección.

## Límites conocidos

- "Sin diferencia con la mitad" no demuestra que no haya dirección. Con 60 mundos solo se verían bien desequilibrios de 70 a 30 o mayores.
- Que cambie a su aire no se distingue aquí de que la empujen, en cada mundo, otras mejoras que la arrastran.

Una ejecución de prueba con edades cien veces menores (semilla 49900) comprueba que el programa funciona. No se usa.

## Ejecución

```sh
seq 49001 49060 | xargs -P 3 -L 1 node --max-old-space-size=256 experiments/049-colonizar-va-por-libre/run.ts
node experiments/049-colonizar-va-por-libre/analyze.ts
```

## Resultados

Ejecutado el 2026-12-24. Datos en `results.json`.

**Validez:** se cumple. Los 60 mundos tienen todas las medidas, y las dos mitades de las repeticiones coinciden en el signo en los 60.

1. **Competir mejora en más mundos que colonizar:** en 25 mundos solo mejora una de las dos, y en los 25 es competir, p = 0,00000006. Competir mejora en 55 de 60; colonizar, en 30 de 60.
2. **Colonizar explica el arranque con poca gente:** el lado que crece más a solas va ganando en los 60 duelos, p = 2 × 10⁻¹⁸.

Colonizar mejora justo en la mitad de los mundos (p = 1). Según la tabla escrita: compatible con que cambie a su aire.

| Edad | Vivos en el tick 100, mediana | Mundos que mejoran respecto a la edad anterior |
|---|---|---|
| 25.000 | 955 | |
| 50.000 | 1.209 | 44 de 60 |
| 100.000 | 1.173 | 35 |
| 200.000 | 988 | 33 |
| 400.000 | 399 | 22 |

## Conclusión

**Se cumplen las dos predicciones.** Evolucionar en un mundo lleno mejora la capacidad de competir en casi todos los mundos. La de colonizar mejora en unos y empeora en otros.

**Pero "a su aire" se queda corto.** Esto lo he visto después, sin predecirlo:

- **Se pierde más de lo que se gana.** En 26 mundos la capacidad de colonizar cae a la mitad o menos, y solo en 10 se dobla. En 5, los 50 colonos no han crecido nada en el tick 100, y aun así esas poblaciones ganan en un mundo lleno.
- **Sube al principio y baja al final.** El último tramo mejora en 22 de 60 mundos. Puede que el resultado de mitad y mitad sea solo el punto de cruce entre una subida y una bajada.

Eso encaja con una capacidad que se estropea cuando no se usa, pero también con un compromiso que aparece tarde. Este experimento no los separa. Para distinguirlos hay que darles algo que colonizar de vez en cuando: si solo se estropea por falta de uso, debería conservarse sin que compitan peor.
