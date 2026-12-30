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
