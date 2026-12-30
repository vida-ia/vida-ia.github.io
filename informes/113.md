# 113: ¿Se recupera una población cuando se van los parásitos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Convivir con parásitos alarga los programas y los hace peores en un mundo sano (111 y 112). Si los parásitos desaparecen, ¿vuelven a ser lo que eran? ¿Y cuánto de ese daño es solo que ser largo se paga?

## Antecedentes

- El 026: aquí un programa más largo pierde aunque lo que le sobra no se ejecute nunca, porque tener crías cuesta más cuanto más largo es. El 028 y el 030 quitan ese precio.
- El 112, de donde vienen estos parásitos, que alinean los programas antes de comparar.

## Diseño

300 mundos nuevos (semillas 113001 a 113300), adaptados durante 65.000 ticks, siempre con un solo padre. Desde ahí, la misma población sigue **dos futuros** de 40.000 ticks, con mutación:

- **Con parásitos que se van:** 20.000 ticks con ellos y 20.000 sin ellos.
- **Siempre sana.**

Los comparo a mitad de camino y al final, enfrentando a las poblaciones en un mundo sano, sin parásitos ni mutación, como en el 111. El duelo de mitad de camino se repite con **la longitud gratis**: ni tener crías ni vivir cuesta más por ser largo.

## Qué he visto antes de lanzar

Primero 8 mundos con otro rival (el de muertes a ciegas del 112): con la longitud gratis, los de los parásitos seguían perdiendo en 7. Después otros 8 con este diseño. Y 30 mundos de ensayo (113901 a 113930), que no se usan:

| Duelo en un mundo sano | Gana la primera | Pierde |
|---|---|---|
| A mitad de camino, con parásitos contra siempre sana | 7 | 23 |
| Lo mismo, con la longitud gratis | 15 | 15 |
| Al final contra cuando se fueron los parásitos | 29 | 1 |
| Al final contra la siempre sana | 12 | 18 |
| Al final contra antes de que llegaran | 18 | 12 |

Con la longitud gratis, la población con parásitos saca mejor parte en 21 mundos, peor en 1 e igual en 8. En mediana, las instrucciones pasan de 17 a 31 con parásitos y bajan a 29 cuando se van. En la siempre sana siguen en 17.

## Criterio

**Validez:** hacen falta 240 mundos con todas las poblaciones vivas y todos los duelos con resultado. **Control positivo:** la población adaptada gana a la que había antes del cambio de comida, con p < 0,05.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **¿Mejoran al irse los parásitos?** Mundos en que la población del final gana a la que era cuando se fueron. **Predigo** que la mayoría.
2. **¿Alcanzan a la siempre sana?** Mundos en que la población del final gana a la siempre sana del final. **Predigo** que son menos de la mitad.
3. **¿Pesa el precio de ser largo?** Mundos en que, a mitad de camino, la población con parásitos saca mejor parte contra la siempre sana con la longitud gratis que con el precio normal. **Predigo** que la mayoría.

**Potencia:** con 270 mundos decididos, 93 % si la proporción real es de 62 de cada 100, y 79 % si es de 60. En la segunda, el ensayo da 40 de cada 100, así que **puede quedarse sin respuesta**.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Pierde | Se recupera en parte. Los parásitos dejan una marca que dura más que ellos |
| Sí | No se ve | Se recupera, y no puedo decir si del todo |
| Sí | Gana | Pasar por los parásitos acaba siendo una ventaja |
| No se ve | Cualquiera | No veo que se recupere |

La 3 se lee aparte: si sale que sí, el precio de la longitud explica al menos una parte del daño.

**Secundarias, sin umbral:** los demás duelos, cuántos ganan o pierden con claridad, y longitud, programas distintos y vivos en cada momento.

## Límites conocidos

- Solo miro 20.000 ticks sin parásitos. Con más tiempo podrían alcanzar a los demás.
- Quitar el precio de la longitud cambia el mundo entero: todos tienen crías más baratas.
- Sin mutación, en los duelos cuenta lo que ya son, no lo que podrían llegar a ser.
- Parásitos muy agresivos, con una configuración que elegí entre 12.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 113001 113300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/113-tiene-vuelta-atras/run.ts
node experiments/113-tiene-vuelta-atras/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-30 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 299 mundos; pedía 240. **Control positivo:** la población adaptada gana a la de antes del cambio en 292 de 299, p = 8e-77.

1. **¿Mejoran al irse los parásitos? Sí.** Ganan a lo que eran cuando se fueron en 289 de 299 mundos, p = 3e-72. Predicción cumplida.
2. **¿Alcanzan a la siempre sana? No.** Le ganan en 115 de 299, p = 8e-5. Predicción cumplida.
3. **¿Pesa el precio de ser largo? Sí.** Con la longitud gratis sacan mejor parte en 189 mundos y peor en 3, p = 4e-52. En los otros 107 da igual. Predicción cumplida.

**Con parásitos contra siempre sana, en un mundo sano:**

| | Gana | Claramente mejor | Claramente peor |
|---|---|---|---|
| Cuando se van los parásitos | 60 de 299 | 56 | 231 |
| Lo mismo, con la longitud gratis | 143 de 299 | 120 | 124 |
| 20.000 ticks después, precio normal | 115 de 299 | 112 | 171 |

| Mediana | Antes | Con parásitos | 20.000 ticks sin ellos | Siempre sana, al final |
|---|---|---|---|---|
| Instrucciones por programa | 18,6 | 30,5 | 29,0 | 18,3 |
| Programas distintos | 207 | 262 | 253 | 198 |

Al final también ganan a lo que eran antes de que llegaran los parásitos en 177 de 299 mundos.

## Conclusión

**Se recuperan en parte.** Sin parásitos mejoran casi siempre, pero tras el mismo tiempo que convivieron con ellos siguen por detrás de los que nunca los tuvieron. Y siguen siendo largos: solo pierden una o dos instrucciones de las doce que ganaron.

**El precio de ser largo explica buena parte del daño.** Con la longitud gratis, pasan de ganar en 60 mundos a ganar en 143, casi la mitad. No he probado que sea un empate, así que no digo que lo explique todo.

**Lo que no prueba:** que la marca sea permanente. Con más tiempo podrían acortarse y alcanzar a los demás.

**Siguiente paso:** para qué sirven las instrucciones de más. En una prueba aparte, casi todas las que se añaden no llegan a ejecutarse.
