# 051: ¿Hace falta terreno vacío, o basta con que mueran muchos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 050, vaciar la mitad del tablero cada 500 ticks hace que las poblaciones colonicen mejor. Un desastre hace dos cosas a la vez: deja una región vacía que ocupar y mata a la mitad. ¿Cuál importa?

La idea del tercer grupo viene de una revisión externa.

## Diseño

Los mismos 90 mundos del 050 (semillas 50001 a 50090), con un tercer futuro desde el tick 25.000 hasta el 400.000:

- **Repartido:** cada 500 ticks, cada criatura muere con probabilidad de un medio, esté donde esté. La comida se queda.

Los otros dos, **tranquilo** y **en banda**, son los del 050 y no se repiten. El mundo es determinista, así que los tres comparten el mismo pasado; el programa lo comprueba con los genomas del tick 25.000.

En una prueba con tres poblaciones tranquilas del 050, los dos desastres matan a la mitad. Después nacen un número parecido de crías (entre un 3 % y un 16 % menos en el repartido, en las dos que se recuperan). El hueco repartido se rellena algo antes.

Las medidas son las del 050:

- **Colonizar:** vivos en el tick 100 al soltar 50 individuos solos en un mundo vacío con comida. Media de 8, en logaritmo de vivos más uno.
- **Competir:** duelo de 600 contra 600 en un mundo lleno, sin comida inicial ni mutación, 3.000 ticks, media de 4.

## Criterio

**Control positivo:** la medida ya distinguió dos futuros en estos mismos mundos (050: 72 de 90, p = 0,000000008). Sirve para lo que se le pide aquí.

**Validez:** al menos 75 mundos con todas las medidas. Para la prueba 2, además, las crías nacidas en el futuro repartido deben ser entre 0,7 y 1,3 veces las del futuro en banda, en la mediana. Si no, los dos desastres no son comparables y la prueba 2 no se interpreta.

**Efecto mínimo que me importa:** que un futuro gane en al menos 7 de cada 10 mundos. Con 90 mundos, la potencia para verlo es del 93 %. Si no hubiera ninguna diferencia, la prueba de equivalencia lo confirmaría también en el 93 % de los casos.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una:

1. **¿Bastan las muertes?** El futuro repartido coloniza mejor que el tranquilo. **Predigo** que sí, en más de la mitad de los mundos.
2. **¿Añade algo el terreno vacío?** El futuro en banda coloniza mejor que el repartido. **Predigo** que sí, en más de la mitad. Si no hay diferencia, se hace la prueba de equivalencia con margen de 0,2 y umbral 0,025.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Gana la banda | Las muertes ayudan, y el terreno vacío añade algo |
| Sí | Equivalentes | Bastan las muertes: el terreno vacío no añade un efecto grande |
| Sí | Ni diferencia ni equivalencia | Las muertes ayudan; del terreno no se sabe |
| No | Gana la banda | Lo que importa es el terreno vacío |
| No | Otra cosa | No se puede decidir |

Si gana el repartido en la 2, el terreno vacío estorba, y habrá que explicarlo.

**Secundarias, sin umbral:** si el futuro repartido coloniza mejor que en el tick 25.000, y sus duelos en un mundo lleno contra los otros dos y contra la población del 25.000.

## Límites conocidos

- Los resultados de los otros dos futuros ya se conocen. El del repartido, no.
- Al reutilizar los mundos, el 051 no es una réplica del 050: si el azar favoreció entonces a la banda, también lo hace aquí.
- El hueco repartido se rellena antes, así que hay algo menos de tiempo con espacio libre.
- Matar al azar también deja huecos. La prueba separa una región vacía de muchos huecos pequeños, no el espacio de las muertes.

Una ejecución de prueba con edades diez veces menores comprueba que el programa funciona. No se usa.

## Ejecución

Necesita los datos de `runs/050/`.

```sh
seq 50001 50090 | xargs -P 2 -L 1 node --max-old-space-size=256 experiments/051-muertes-repartidas/run.ts
node experiments/051-muertes-repartidas/analyze.ts
```

## Resultados

Ejecutado el 2026-12-24. Datos en `results.json`.

**Validez:** se cumple. Los 90 mundos tienen todas las medidas. En el futuro repartido nacen 0,95 veces las crías del futuro en banda (mediana), dentro de lo exigido.

1. **Las muertes bastan para mejorar:** el futuro repartido coloniza mejor que el tranquilo en 59 de 90 mundos, p = 0,004. Predicción cumplida.
2. **El terreno vacío no añade un efecto grande:** el futuro en banda gana al repartido en 53 de 90, p = 0,11. La prueba de equivalencia descarta un reparto de 70 a 30, p = 0,016. Predicción fallida.

| Secundarias, sin umbral | Mundos | p |
|---|---|---|
| El repartido coloniza mejor que en el tick 25.000 | 74 de 90 | 4 × 10⁻¹⁰ |
| Gana al tranquilo en un mundo lleno | 64 de 90 | 0,00008 |
| Gana al de banda en un mundo lleno | 61 de 90 | 0,001 |
| Gana a la población del tick 25.000 en un mundo lleno | 90 de 90 | 2 × 10⁻²⁷ |

## Conclusión

**Se cumple la primera predicción y falla la segunda.** Según la tabla escrita: bastan las muertes, y el terreno vacío no añade un efecto grande. Uno moderado no queda descartado.

**Lo que no esperaba:** las poblaciones con muertes repartidas también compiten mejor en un mundo lleno, contra las tranquilas y contra las de banda. Era una medida secundaria, así que es una pista fuerte y no una conclusión.

Eso cambia cómo leo el 050. "Lo que se usa se conserva" explica que no pierdan la colonización, pero no que mejoren en las dos cosas. Una explicación más simple es que, cuando muchos mueren, nacen más: hay más mutaciones y más selección en el mismo tiempo. Aquí nacen 1,8 veces las crías del futuro tranquilo (mediana).

**Visto después:** el terreno vacío quizá proteja de los peores casos. La colonización cae a la mitad o menos en 0 mundos con banda y en 5 con muertes repartidas (30 en los tranquilos). Son pocos para afirmarlo.

**Siguiente paso:** el 052 repite la sorpresa con mundos nuevos y la prueba con el mismo número de nacimientos.
