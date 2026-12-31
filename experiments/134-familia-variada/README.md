# 134: ¿Se salva una familia grande si es variada?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 133, un programa que empieza siendo uno de cada cinco, con todas las copias idénticas, casi siempre pierde terreno con parásitos. Pero un programa raro que **crece** hasta ser uno de cada cinco muchas veces no cae. ¿Será porque por el camino sus descendientes han cambiado, y ya no son copias?

## Diseño

300 mundos nuevos (semillas 134001 a 134300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. De cada uno cojo **un programa**, elegido como en el 130 y el 133. Empieza siendo uno de cada veinte, entre los demás programas de su población que se diferencian de él en más de 9 instrucciones.

Sigo a **su familia**, que son todos sus descendientes. Si en los primeros 3.000 ticks llega a ser el 20 % del mundo, juego la partida de dos maneras desde ese momento:

- **Variada:** cada uno sigue con su programa.
- **Igualada:** todos los de la familia pasan a llevar el programa más repetido entre ellos.

Hasta ese instante las dos son **la misma partida**, con el mismo azar. En las dos reinicio la memoria de la familia, para que solo cambie el programa. Los parásitos no se tocan.

Ocho partidas **sin parásitos** y ocho con los **intermedios** (3 crías por víctima), con mutación y sin el escalón en lo que cuesta vivir.

**La medida:** qué parte del mundo tiene la familia 500 ticks después. Resto la igualada a la variada, y hago la media de las partidas de cada mundo.

## Qué he visto antes de lanzar

**La idea era otra.** Esperaba que un raro que crece acabara cayendo al hacerse común. En 8 mundos (134931 a 134938) no se veía. De ahí salió esta pregunta.

**El ensayo:** 30 mundos (134901 a 134930), que no se usan. Con parásitos, la familia llega al 20 % en 125 de 240 partidas, y para entonces tiene unos 36 programas distintos. A los 500 ticks:

| | Sin parásitos | Con parásitos |
|---|---|---|
| Parte del mundo si es variada (mediana) | 26 % | **20 %** |
| Si es igualada | 30 % | **10 %** |
| Mundos en que le va mejor variada | 11 de 28 | **26 de 28** |

## Criterio

**Validez:** hacen falta 240 mundos con alguna partida así con parásitos, y 200 con alguna también sin ellos. **Control positivo:** la medida nota lo que ya vi en el 133. Con parásitos, la familia igualada pierde terreno en más de la mitad de sus partidas, en la mayoría de los mundos, con p < 0,05. En el ensayo, 22 de 27.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **Con parásitos,** mundos en que a la familia le va mejor variada que igualada. **Predigo** que la mayoría.
2. **¿Es por los parásitos?** Mundos en que ser variada le ayuda más con parásitos que sin ellos. **Predigo** que la mayoría. En el ensayo, 23 de 26.

**Potencia:** en la primera, con 240 mundos, 93 % si la proporción real es de 62 de cada 100. En la segunda, con 200, 86 % si es de 62 y 98 % si es de 65.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Una familia grande aguanta a los parásitos en parte por ser variada |
| Sí | No se ve | Le va mejor variada, y no puedo decir que sea por los parásitos |
| No se ve | Cualquiera | No veo que ser variada la salve |

**Secundarias, sin umbral:** lo mismo a los 250 y 1.000 ticks, cuántas veces crece y cuántas desaparece.

## Límites conocidos

- **Solo cuentan las familias que llegan al 20 %.** Son las que mejor se defienden, no una muestra de todas.
- El programa más repetido puede ser mejor o peor que la media de la familia. Para eso está la comparación sin parásitos.
- **También es el que los parásitos mejor conocen.** Igualar la familia quita variedad y además la deja en el peor programa posible frente a ellos. No separo las dos cosas.
- Los mundos sin parásitos y con ellos llegan al 20 % en momentos distintos y con familias distintas.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 134001 134300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/134-familia-variada/run.ts
node experiments/134-familia-variada/analyze.ts
```
