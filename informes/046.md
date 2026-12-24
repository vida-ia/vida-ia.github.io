# 046: ¿Pierden también en un mundo lleno, como el suyo?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 045, la población de 400.000 ticks pierde contra su antepasada de 25.000 en 27 de 90 mundos. ¿Son de verdad peores, o el duelo no se parecía al mundo donde evolucionaron?

## Diseño

Las mismas poblaciones guardadas del 045 (semillas 45001 a 45090) y los mismos duelos, con otras condiciones:

| | 045 | 046 |
|---|---|---|
| Al empezar | 50 de cada población | 600 de cada una, casi lo que cabe |
| Comida inicial | 10 por casilla | Ninguna |
| Mutación | No | La normal |
| Duración | 1.000 ticks | 3.000 ticks |
| Repeticiones | 8 | 4 |

Como control, la población de 200.000 contra sí misma. Además se repite el duelo de la última contra la primera en el mundo lleno **sin mutación**, para saber cuál de los dos cambios cuenta.

Gana una población si le quedan más de la mitad de los supervivientes.

## Criterio

**Validez:** al menos 80 mundos con todos los duelos, y que el control no favorezca a ningún grupo (binomial, p > 0,01).

Tres pruebas principales, binomiales, bilaterales, umbral p < 0,0167 cada una:

1. **400.000 contra 25.000, mundo lleno frente al duelo del 045,** en los mundos donde cambia el ganador. **Predigo** que la mayoría de los cambios son a favor de los descendientes: su derrota venía en parte de las condiciones del duelo.
2. **400.000 contra 200.000 en el mundo lleno.** **Predigo** que gana la de 400.000 en más de la mitad de los mundos.
3. **¿Se mejora cada vez menos en el mundo lleno?** El tramo de 25.000 a 50.000 frente al de 200.000 a 400.000, en cada mundo. **Predigo** que es mayor el primero.

| Resultado de 1 | Conclusión |
|---|---|
| A favor de los descendientes | Parte de sus derrotas era del duelo, no de ellos |
| Sin diferencia | No hay indicios de que el duelo tuviera la culpa |
| A favor de los antepasados | El mundo lleno les va aún peor |

Para afirmar que algunas poblaciones empeoran de verdad, tienen que seguir perdiendo en el mundo lleno.

**Descriptivo:** de los 20 mundos que perdían con claridad en el 045 (menos del 40 %), cuántos ganan ahora; el efecto de la mutación; y los cuatro tramos.

## Límites conocidos

- Los mundos son los del 045: las pruebas 2 y 3 no son una réplica independiente.
- El mundo lleno se parece más al suyo, pero no es el mismo: ellos no convivían con antepasados de 375.000 ticks antes.
- Cambian varias cosas a la vez. Solo la mutación se separa.

**Piloto:** las tres semillas de prueba del 045. El control dio entre 0,45 y 0,50, y en las tres ganaban los descendientes, igual que en el 045. No se usan en el análisis.

## Ejecución

```sh
seq 45001 45090 | xargs -P 3 -L 1 node --max-old-space-size=256 experiments/046-mundo-lleno/run.ts
node experiments/046-mundo-lleno/analyze.ts
```

## Resultados

Ejecutado el 2026-12-24. Datos en `results.json`.

**Validez:** se cumple. Los 90 mundos tienen todos los duelos y el control reparte 39 a 51 (p = 0,25).

1. **400.000 contra 25.000:** en 26 mundos los descendientes pasan de perder a ganar y en ninguno al revés, p = 0,00000003. Ahora ganan en 89 de 90.
2. **400.000 contra 200.000:** ganan en 59 de 90, p = 0,004.
3. **Cada vez menos:** el primer tramo mejora más que el último en 64 de 90, p = 0,00008.

| Duelo en el mundo lleno | Gana la más vieja, de 90 | Mediana |
|---|---|---|
| 50.000 contra 25.000 | 86 | 0,93 |
| 100.000 contra 50.000 | 83 | 0,95 |
| 200.000 contra 100.000 | 76 | 0,78 |
| 400.000 contra 200.000 | 59 | 0,59 |

## Conclusión

**Se cumplen las tres predicciones.** Las derrotas del 045 venían de las condiciones del duelo. De los 20 mundos que perdían con claridad, 19 ganan ahora y el otro queda en 0,47.

**Las poblaciones se adaptan a vivir en un mundo lleno, y algunas lo pagan en uno vacío.** Es un compromiso conocido en ecología: ser bueno colonizando o ser bueno compitiendo cuando no sobra nada.

**La mejora sigue hasta el tick 400.000, cada vez más despacio,** como en Lenski. Son los mundos del 045, así que falta repetirlo con otros.

**La mutación no cuenta:** sin ella gana la misma población en los 90 mundos. Lo que cambia el resultado es el mundo lleno, la falta de comida inicial o la duración; no los he separado.

**Aviso para los experimentos anteriores:** otras competiciones de este proyecto empiezan también con pocos y comida inicial. Miden en parte quién coloniza mejor. En la serie de las zonas se comparan dos lugares con el mismo comienzo, lo que debería compensarlo en parte, pero no está comprobado.

**Corrección posterior (048):** no es un compromiso general. Con poca gente, los descendientes empiezan mejor en unos mundos y mucho peor en otros, casi mitad y mitad. Que ganen en un mundo lleno se mantiene.
