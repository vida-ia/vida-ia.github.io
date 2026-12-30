# 124: ¿Paran de alargarse, y qué los para?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

El 123 mostró que el tope de unas 30 instrucciones lo ponía yo, con un escalón en lo que cuesta vivir. Sin él, a los 20.000 ticks los programas con parásitos iban por 36. ¿Siguen creciendo o paran? Y si paran, ¿es porque ser largo aún cuesta algo?

## Diseño

300 mundos nuevos (semillas 124001 a 124300), adaptados durante 65.000 ticks, sin parásitos, con un solo padre y con el escalón. Con esos programas siembro **dos mundos** iguales de **50.000 ticks**, con mutación, sin el escalón y con los parásitos agresivos del 112:

- **Pagando:** tener una cría cuesta más cuanto más largo es el programa, como siempre.
- **Gratis:** la longitud no cuesta nada.

Mido la longitud cada 5.000 ticks. En mi mundo un programa no puede pasar de **256 instrucciones**, y ese tope sigue ahí en los dos.

## Qué he visto antes de lanzar

Primero, 6 mundos de 100.000 ticks (124931 a 124936). Pagando, en 5 casi nada cambió después de los 10.000. Eran 10, pero el ordenador se quedó sin memoria.

Después, 30 mundos de ensayo de 50.000 ticks (124901 a 124930), que no se usan. En 1 se extinguió una población. En los otros 29:

| | Pagando | Gratis |
|---|---|---|
| Instrucciones a los 0, 10.000 y 50.000 ticks, mediana | 20, 34 y 35 | 20, 41 y 56 |
| Desde los 10.000, cambian menos de 3 | **22** | **13** |
| Desde los 10.000, crecen 3 o más | 5 | 14 |
| Acaban a menos de 6 del máximo de 256 | 0 | 1 |

Desde los 10.000 ticks crecen más gratis que pagando en 21 de 29.

## Criterio

**Validez:** hacen falta 240 mundos con las dos poblaciones vivas hasta el final. **Control positivo:** pagando, a los 10.000 ticks son más largos que al empezar, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, umbral p < 0,025 cada una:

1. **¿Paran?** Mundos en que, pagando, la longitud media cambia menos de 3 instrucciones entre los 10.000 y los 50.000 ticks. **Predigo** que más de la mitad.
2. **¿Los para el precio?** Mundos en que, desde los 10.000 ticks, crecen más gratis que pagando, sin los empates. **Predigo** que la mayoría.

**Potencia:** con 240 mundos, 93 % en cada prueba si la proporción real es de 62 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Dan un estirón y paran, y lo que ser largo cuesta ayuda a pararlos |
| Sí | No se ve | Paran, y no veo que sea por el precio |
| No se ve | Sí | Pagando no puedo decir que paren, pero el precio los frena |
| No se ve | No se ve | No sé si paran ni qué los frena |

**Secundarias, sin umbral:** cuántos siguen creciendo de cada tipo, si gratis acaban más largos, cuántos tocan el máximo, cuántas instrucciones podrían ejecutarse y cómo cambian las muertes con el tiempo.

## Límites conocidos

- "Parar" es cambiar menos de 3 instrucciones de media. Dentro de esa media pueden estar cambiando muchas cosas.
- Pueden estar quietos porque la población se ha quedado con una sola familia, no porque su longitud sea la mejor.
- 50.000 ticks. Un estirón raro y tardío se me puede escapar.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 124001 124300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/124-cuando-paran/run.ts
node experiments/124-cuando-paran/analyze.ts
```

## Resultados

Ejecutado la noche del 2026-12-30 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 290 mundos; pedía 240. **Control positivo:** pagando, a los 10.000 ticks son más largos que al empezar en 284 de 290, p = 8e-76.

1. **¿Paran? Sí, en la mayoría.** Pagando, la longitud cambia menos de 3 instrucciones entre los 10.000 y los 50.000 ticks en 187 de 290 mundos, p = 9e-7. En 73 siguen creciendo y en 30 menguan. Predicción cumplida.
2. **¿Los para el precio? En parte, sí.** Desde los 10.000 ticks crecen más gratis que pagando en 228 de 290, p = 2e-23. Predicción cumplida.

| | Pagando | Gratis |
|---|---|---|
| Instrucciones a los 0, 10.000 y 50.000 ticks, mediana | 19, 36 y 36 | 19, 52 y 66 |
| Desde los 10.000, cambian menos de 3 | **187** | **97** |
| Desde los 10.000, crecen 3 o más | 73 | 185 |
| Acaban a menos de 6 del máximo de 256 | 0 | 59 |
| Muertes por parásitos en los primeros 5.000 ticks, mediana | 13.667 | 10.348 |
| Muertes por parásitos en los últimos 5.000 ticks, mediana | 2.041 | 67 |

## Conclusión

**Dan un estirón y suelen parar.** Casi todo el crecimiento ocurre en los primeros 5.000 ticks, y con él caen las muertes. Después, en dos de cada tres mundos la longitud se queda donde está.

**Lo que ser largo cuesta ayuda a pararlos.** Gratis, la mayoría sigue creciendo, y uno de cada cinco llega al máximo que permite el mundo. Pero en 97 también paran sin que les cueste nada, así que el precio no es todo.

**Cuando ser largo es gratis, los parásitos casi desaparecen como problema:** al final matan a 67 en 5.000 ticks. No sé si es por la longitud o por otra cosa que cambie a la vez.

**Lo que no prueba:**

- Que paren porque esa longitud sea la mejor. Podría ser que toda la población sea ya una sola familia.
- Qué los para en los 97 mundos donde es gratis.
- Dónde pararían los que tocan el máximo: ese tope también es mío.
