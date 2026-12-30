# 116: ¿Se alargan los programas si ya se mezclan?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Contra los parásitos he visto dos cosas que ayudan: mezclarse con otro padre (102) y llevar relleno que te hace distinto (114). Con un solo padre, los programas se alargan solos (111, 112 y 115). Si ya se mezclan, ¿también?

## Diseño

300 mundos nuevos (semillas 116001 a 116300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. Con esos programas siembro **cuatro mundos** iguales de 20.000 ticks, con mutación:

| | Sin parásitos | Con parásitos |
|---|---|---|
| **Un solo padre** | ✓ | ✓ |
| **Mezclándose** en todos los nacimientos, con cualquiera | ✓ | ✓ |

Los parásitos son los del 112: alinean los programas enteros y cuentan las diferencias. Los cuatro empiezan con los mismos 1.200 programas en los mismos sitios. Es un cambio frente al 115, que alargaba el mismo mundo: así solo adapto una vez y el cálculo baja a menos de la mitad.

Al final mido la longitud y enfrento a las poblaciones en un mundo sano, con un solo padre y sin mutación.

## Qué he visto antes de lanzar

8 mundos de prueba con el diseño del 115, donde ninguna población que se mezclaba se alargó, y 30 de ensayo (116901 a 116930), que no se usan. En 3 de los 30 se extinguió alguna población con parásitos. En los otros 27:

| Mediana | Al empezar | Un padre, sana | Mezclada, sana | Un padre, con parásitos | Mezclada, con parásitos |
|---|---|---|---|---|---|
| Instrucciones por programa | 19,4 | 19,2 | 19,3 | **30,9** | **19,5** |
| Muertes por parásitos | | | | 57.777 | 1.844 |

Con parásitos, la mezclada es más larga que la de un solo padre en 2 de 27. Crece 3 instrucciones o más frente a la mezclada sana en 1 de 27; la de un solo padre, frente a la suya, en 24 de 27.

## Criterio

**Validez:** hacen falta 240 mundos con las cuatro poblaciones vivas al final. **Control positivo:** con un solo padre, los programas se alargan con parásitos, como en el 111, el 112 y el 115, con p < 0,05.

Dos pruebas principales sobre los mundos, umbral p < 0,025 cada una:

1. **¿Se alargan menos si se mezclan?** Mundos en que, con parásitos, los programas que se mezclan acaban más largos que los de un solo padre. Binomial y bilateral. **Predigo** que son menos de la mitad.
2. **¿Es que casi no se alargan?** Mundos en que los que se mezclan acaban al menos **3 instrucciones** más largos con parásitos que sin ellos. **Predigo** que son menos de uno de cada cuatro. Binomial, de un lado, contra 25 de cada 100.

**Potencia de la segunda:** con 290 mundos, 99 % si la proporción real es de 15 de cada 100, y 79 % si es de 18.

| 1 | 2 | Lectura |
|---|---|---|
| Menos | Sí | Con parásitos, quien se mezcla casi no se alarga |
| Menos | No | Se alargan, pero menos que con un solo padre |
| No se ve | Cualquiera | No puedo decir que mezclarse cambie cuánto se alargan |

**Secundarias, sin umbral:** muertes por parásitos, los duelos, vivos, programas distintos y cuántas instrucciones podrían ejecutarse.

## Límites conocidos

- **No dice por qué.** Puede que no les haga falta alargarse, porque mezclarse ya los hace distintos. O puede que mezclarse lo impida: al cruzar dos programas de distinta longitud, las piezas pueden dejar de encajar.
- **Los parásitos casi desaparecen si se mezclan.** Hay mucha menos presión, así que la comparación no es a igual número de muertes.
- Descarto los mundos donde se extingue alguna población. Son más con parásitos.
- Se mezclan en todos los nacimientos. Con menos mezcla podría ser distinto.
- Parásitos muy agresivos, con una configuración que elegí entre 12.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 116001 116300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/116-dos-defensas/run.ts
node experiments/116-dos-defensas/analyze.ts
```
