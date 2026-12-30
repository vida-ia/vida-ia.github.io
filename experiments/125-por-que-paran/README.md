# 125: ¿Paran porque alargarse más ya no compensa?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Cuando llegan los parásitos, los programas dan un estirón y suelen parar (124). ¿Por qué? Puede ser que, una vez largos, alargarse más ya no compense. O puede que aún les compensara, pero no les salga.

## Diseño

300 mundos nuevos (semillas 125001 a 125300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. Con esos programas siembro un mundo de 20.000 ticks con los parásitos agresivos del 112, donde dan el estirón. Así tengo los programas de **antes** y los de **después**.

A cada grupo le hago la misma prueba: un duelo de 3.000 ticks entre esos programas tal cual y los mismos con un **relleno propio**, 12 instrucciones que nunca se ejecutan y el salto que las esquiva, distintas en cada programa. Con los mismos parásitos, cuatro repeticiones.

Como en el 124, no hay escalón en lo que cuesta vivir, pero tener una cría sigue costando más cuanto más largo es el programa.

## Qué he visto antes de lanzar

30 mundos de ensayo (125901 a 125930), que no se usan. En 1 faltó algún duelo. En los otros 29:

| | Antes del estirón | Después |
|---|---|---|
| Instrucciones por programa, mediana | 18 | 37 |
| El relleno gana | **28** | **5** |
| Parte del relleno al final, mediana | 99 % | 2 % |

De los 5 mundos donde aún gana después, 4 son los que menos habían crecido, menos de 9 instrucciones. La relación entre cuánto crecieron y la parte del relleno después es de −0,44.

## Criterio

**Validez:** hacen falta 240 mundos con las dos poblaciones vivas y sin duelos vacíos. **Control positivo:** antes del estirón el relleno gana, como en el 114, con p < 0,05.

Dos pruebas principales, bilaterales, umbral p < 0,025 cada una:

1. **¿Deja de compensar?** Mundos en que el relleno gana después del estirón. Binomial, sin los empates. **Predigo** que son menos de la mitad.
2. **¿Tiene que ver con haber crecido?** Relación entre lo que creció cada mundo y la parte del relleno después (Spearman, con 10.000 permutaciones). **Predigo** que es negativa: cuanto más crecieron, menos compensa.

**Potencia:** en la primera, 93 % con 240 mundos si la proporción real es de 38 de cada 100. En la segunda, 87 % con 240 mundos si la relación real es de −0,22.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Paran cuando alargarse más ya no compensa, y donde no crecieron sigue compensando |
| Sí | No se ve | Deja de compensar, y no puedo decir que sea por haber crecido |
| No se ve o sale al revés | Cualquiera | Aún les compensaría, o no lo sé: paran por otra cosa |

**Secundarias, sin umbral:** el duelo de después según hayan crecido o no 3 instrucciones, si compensa menos después que antes en cada mundo, y cuánto se parecen los programas entre sí.

## Límites conocidos

- **La segunda es una relación, no una causa.** Los mundos que crecen pueden ser distintos en algo más.
- En el estirón no solo se alargan: también se hacen más distintos entre sí. No separo las dos cosas.
- El relleno son 13 instrucciones de golpe. Quizá una o dos más sí compensarían.
- Los duelos empiezan con parásitos nuevos, no con los que ya se habían adaptado.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 125001 125300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/125-por-que-paran/run.ts
node experiments/125-por-que-paran/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 293 mundos; pedía 240. **Control positivo:** antes del estirón el relleno gana en 266 de 293, p = 2e-50.

1. **¿Deja de compensar? Sí.** Después del estirón el relleno gana solo en 21 de 293 mundos, p = 8e-57. Predicción cumplida.
2. **¿Tiene que ver con cuánto crecieron? No lo veo.** La relación es de 0,00, p = 1,0. **Predicción fallada.** En el ensayo era de −0,44.

| Mediana | Antes del estirón | Después |
|---|---|---|
| El relleno gana | **266 de 293** | **21 de 293** |
| Parte del relleno al final | 99 % | 1 % |
| Instrucciones por programa | 18 | 36 |
| Parejas de programas casi iguales | 11 % | 4 % |

Compensa menos después que antes en 282 de 288 mundos.

**Mirado aparte, sin umbral:** en los 16 mundos que crecieron menos de 3 instrucciones el relleno aún gana en 9; en los 277 que crecieron más, en 12. Quizá importe haber dado el estirón y no de cuánto fue. Son pocos mundos y lo separé sin que fuera una prueba principal, así que es una pista y nada más.

## Conclusión

**Cuando paran, alargarse más ya no compensa.** El mismo relleno que antes del estirón gana casi siempre, después pierde casi siempre. Encaja con que paren por eso.

**No sé qué lo cambia.** Esperaba que compensara menos cuanto más hubiera crecido cada mundo, y no es así. En esos 20.000 ticks los programas también se vuelven más distintos entre sí, y eso ya protege sin necesidad de relleno.

**Lo que no prueba:**

- Que sea la longitud lo que agota la ventaja.
- Que una o dos instrucciones más no compensen. Aquí añado 13 de golpe.
- Que pase igual con los parásitos que ya convivían con ellos: los del duelo son nuevos.
