# 045: ¿Tiene techo la evolución?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

Los evolucionados ganan siempre al ancestro (000). Pero ¿siguen mejorando, o llega un momento en que ya no? En el experimento de Lenski, las bacterias siguen mejorando tras decenas de miles de generaciones, cada vez más despacio. ¿Pasa aquí?

## Diseño

90 mundos normales nuevos (semillas 45001 a 45090) hasta el tick 400.000. Se guarda la población cada vez que se dobla la edad: 25.000, 50.000, 100.000, 200.000 y 400.000.

**Duelo:** dos poblaciones de distinta edad del mismo mundo compiten a mitades, sin mutación, en un mundo normal con comida inicial. Se mira qué parte de los supervivientes desciende de la más vieja a los 1.000 ticks. Cada duelo es la media de 8 competiciones.

En cada mundo: cada edad contra la anterior, la última contra la primera y, como control, la de 200.000 contra sí misma.

## Criterio

**Validez:** al menos 80 mundos con todos los duelos, y que el control no favorezca a ninguno de los dos grupos (binomial, p > 0,01).

Tres pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,0167 cada una:

1. **¿Se sigue mejorando al final?** 400.000 contra 200.000. **Predigo** que gana la de 400.000 en más de la mitad de los mundos.
2. **¿Se mejora cada vez menos?** En cada mundo se compara lo que saca la de 50.000 contra la de 25.000 con lo que saca la de 400.000 contra la de 200.000. **Predigo** que es mayor lo primero, aunque el segundo tramo dura ocho veces más.
3. **¿Se acumula la mejora?** 400.000 contra 25.000. **Predigo** que gana la de 400.000 en casi todos los mundos. Si no ganara, lo que se mejora sería solo frente a los contemporáneos.

| 1 | 2 | Conclusión |
|---|---|---|
| Gana la vieja | Cada vez menos | Mejora sin parar, pero más despacio, como en Lenski |
| Gana la vieja | Sin diferencia o más | No hay indicios de que se acerque a un techo |
| Sin diferencia | Cada vez menos | Compatible con un techo antes del 200.000 |
| Sin diferencia | Sin diferencia | No se distingue |

**Descriptivo:** los cuatro tramos, y la longitud de los programas en cada edad.

## Límites conocidos

- Doblar la edad no es dar el mismo tiempo: cada tramo dura el doble que el anterior.
- La parte de los supervivientes tiene tope en 1. Una mejora enorme y otra solo grande pueden parecer iguales.
- El duelo mide competir en un mundo normal con comida inicial y sin mutación, no toda la aptitud.
- Que en un mundo no gane la de 400.000 no prueba que haya dejado de mejorar.

**Piloto:** tres semillas fuera del rango (45900 a 45902). Con duelos de 5.000 ticks casi todos daban 0,99, así que los acorté a 1.000 y doblé las repeticiones. En los tres, la de 400.000 ganaba a la de 200.000 y a la de 25.000. No se usan en el análisis.

## Ejecución

```sh
seq 45001 45090 | xargs -P 3 -L 1 node --max-old-space-size=256 experiments/045-tiene-techo/run.ts
node experiments/045-tiene-techo/analyze.ts
```

## Resultados

Ejecutado el 2026-12-24. Datos en `results.json`.

**Validez:** se cumple. Los 90 mundos tienen todos los duelos y el control reparte 44 a 46 (p = 0,92). Contra sí misma, una población saca entre 0,47 y 0,53 en ocho de cada diez mundos.

| Duelo | Gana la más vieja, de 90 | Mediana | p |
|---|---|---|---|
| 50.000 contra 25.000 | 75 | 0,71 | 9e-11 |
| 100.000 contra 50.000 | 63 | 0,67 | 0,0002 |
| 200.000 contra 100.000 | 59 | 0,56 | 0,004 |
| **1.** 400.000 contra 200.000 | 56 | 0,53 | 0,026 |
| **3.** 400.000 contra 25.000 | 63 | 0,97 | 0,0002 |

**2.** El primer tramo mejora más que el último en 56 de 90 mundos, p = 0,026.

## Conclusión

**Se cumple una predicción de tres, y no como esperaba.** Las pruebas 1 y 2 van en el sentido predicho, pero no llegan al umbral de 0,0167. No se distingue si se sigue mejorando al final ni si la mejora se frena.

**La 3 se cumple en 63 de 90 mundos, y yo esperaba casi todos.** En 20 la población de 400.000 no llega al 40 % contra su antepasada de 25.000, y en 15 se queda en el 14 % o menos. No es ruido del duelo: el control apenas se mueve.

**Dos explicaciones posibles**, que este experimento no separa:

- Se mejora frente a los contemporáneos, no en general.
- El duelo no se parece al mundo donde evolucionaron: empieza con pocos, mucha comida y sin mutación. Quien se adapta a un mundo lleno puede perder en uno vacío.

El 046 lo comprueba con las mismas poblaciones.

**Corrección posterior (046):** era el duelo. En un mundo lleno, los descendientes ganan en 89 de 90, y las pruebas 1 y 2 sí superan el umbral.
