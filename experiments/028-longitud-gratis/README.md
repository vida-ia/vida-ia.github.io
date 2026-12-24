# 028: ¿Compensa el reflejo si la longitud es gratis?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 026 y el 027 los reflejos pierden contra el ladrón corriente, y la explicación propuesta es el precio de reproducir un genoma más largo. Aquí se quita esa causa: si es correcta, los reflejos deben pasar a ganar.

## Diseño

Como el 026: dos programas por mundo, sin mutaciones, 5.000 ticks. Cambia una regla: reproducirse cuesta 25 de energía para todos, lo que ya pagaba `armed`, tenga el genoma la longitud que tenga (`lengthCost: 0`). El metabolismo no cambia: es el mismo hasta 32 instrucciones.

80 semillas nuevas (28001 a 28080). Cada programa compite contra `armed`: `padded` (26 instrucciones, 11 muertas), `skittish` (reflejo de 11), `short` (reflejo de 5) y `brisk`.

## Criterio

**Validez,** con mordisco normal: `padded` no se distingue de `armed` (binomial, p ≥ 0,01).

**Principales,** con mordisco normal, binomial bilateral por semillas, umbral p < 0,025 cada una:

1. `skittish` gana a `armed`. **Predigo** que en la mayoría.
2. `short` gana a `armed`. **Predigo** que en la mayoría.

| Resultado | Conclusión |
|---|---|
| Se cumplen las dos | El precio de la longitud es lo que impide que compense defenderse |
| Se cumple una | Lo explica para ese reflejo |
| Ninguna mayoría significativa | El precio de la longitud no es la explicación, o no es la única |

**Descriptivo:** `brisk`, y todo con mordisco 1, donde los dos reflejos no deberían tener ventaja.

## Límites conocidos

- Programas escritos a mano y sin mutaciones: no dice si la evolución encontraría el reflejo en ese mundo.
- `brisk` se aparta también de sus crías, y eso le ayuda sin robo.

## Piloto

Con 8 semillas y mordisco normal: `skittish` ganó en 6, `short` en 7, `brisk` en 8 y `padded` en 4.

## Ejecución

```sh
seq 28001 28080 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/028-longitud-gratis/run.ts
node experiments/028-longitud-gratis/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

**Validez:** se cumple. `padded` gana en 40 de 80, p = 1.

| Contra `armed` | Gana, con robo | p | Proporción mediana | Gana, con mordisco 1 |
|---|---|---|---|---|
| `skittish` (principal 1) | 62 de 80 | 8e-7 | 0,65 | 37 de 80 |
| `short` (principal 2) | 64 de 80 | 6e-8 | 0,60 | 41 de 80 |
| `padded` | 40 de 80 | 1 | 0,50 | 38 de 80 |
| `brisk` | 80 de 80 | 2e-24 | 0,91 | 75 de 80 |

## Conclusión

**Se cumplen las dos predicciones: el precio de la longitud es lo que impide que compense defenderse.** Con las reglas normales los reflejos perdían casi siempre contra `armed` (0 de 60 y 1 de 60). Al quitar solo ese precio, ganan. Y ganan por defenderse: sin robo no tienen ventaja.
