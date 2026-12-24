# 027: ¿Compensa un reflejo más corto?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

El reflejo del 026 añade 11 instrucciones y no compensa. ¿Compensa uno de 5? ¿Y cuánto cuesta cada instrucción de más?

## Diseño

El del 026 sin cambios: dos programas por mundo, sin mutaciones, 5.000 ticks, con mordisco normal y con mordisco 1. 60 semillas nuevas (27001 a 27060). Programas en `programs.ts`:

- `armed`: el ladrón corriente, 15 instrucciones.
- `short`: `armed` con un reflejo de 5 instrucciones. Si ha perdido más de 20 de energía desde que comió, va directo a moverse.
- `pad1`, `pad2`, `pad5`: `armed` con 1, 2 o 5 instrucciones que nunca se ejecutan.

## Criterio

Binomial bilateral por semillas, con mordisco normal, umbral p < 0,0125 en cada uno de estos cuatro:

| | Contraste | Predicción |
|---|---|---|
| 1 | `short` contra `armed` | Pierde |
| 2 | `short` contra `pad5` | Ninguna |
| 3 | `pad1` contra `armed` | Pierde |
| 4 | `pad5` contra `armed` | Pierde |

| Resultado | Conclusión |
|---|---|
| `short` pierde contra `armed` | Este reflejo corto tampoco compensa |
| `short` gana a `armed` | Compensa: el problema era lo largo que lo escribí |
| `pad1` pierde | Cualquier defensa tiene que rendir desde la primera instrucción |

**Descriptivo:** `pad2`, y todo lo anterior con mordisco 1.

## Límites conocidos

- Es un reflejo corto, no el más corto posible. Que pierda no demuestra que ninguno compense.
- Programas escritos a mano y sin mutaciones.

## Piloto

Con 8 semillas: `short` perdió contra `armed` en 8 de 8, igual que `pad5`; `pad1`, en 7 de 8. Otro de 4 instrucciones, que huía ante cualquier bajada de energía, se quedó en el 0 % en las 8 y se descartó.

## Ejecución

```sh
seq 27001 27060 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/027-reflejo-corto/run.ts
node experiments/027-reflejo-corto/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22, en unos 3 minutos. Datos en `results.json`.

| Contraste | Gana el primero, con robo | p | Con mordisco 1 |
|---|---|---|---|
| `short` contra `armed` | 1 de 60 | 1e-16 | 0 de 60 |
| `short` contra `pad5` | 50 de 60 | 2e-7 | 34 de 60 |
| `pad1` contra `armed` | 11 de 60 | 8e-7 | 13 de 60 |
| `pad2` contra `armed` | 5 de 60 | 1e-11 | 4 de 60 |
| `pad5` contra `armed` | 0 de 60 | 2e-18 | 0 de 60 |

## Conclusión

**Se cumplen las tres predicciones. Este reflejo corto tampoco compensa.** A igual longitud es una defensa de verdad: gana con robo y no se distingue sin él. Pero protege menos de lo que cuestan sus 5 instrucciones.

**Una sola instrucción inútil ya es una desventaja clara.** Cualquier defensa tiene que rendir más que su peso desde que aparece, y una a medias no rinde nada.
