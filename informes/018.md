# 018: ¿Moverse protege de los ladrones?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En los datos del 016, las poblaciones que más se mueven resisten mejor (correlación de 0,78). ¿Es el movimiento lo que protege? Y si lo es, ¿importa cuánto se mueven o cuándo?

## Diseño

Se interviene sobre el movimiento sin tocar los genomas. Poblaciones que evolucionaron sin robo en el 017 (17001 a 17060), sin ataque, contra los ladrones de 2030: 2.000 ticks de asentamiento, 10 % de ladrones y 1.000 ticks más. Desde que llegan los ladrones, después de cada tick:

| Condición | Intervención |
|---|---|
| `none` | Ninguna |
| `random` | Cada residente es empujado a una celda vecina al azar, si está libre, con probabilidad 0,3 |
| `avoid` | Solo se empuja a los residentes que tienen a alguien al lado, sea quien sea, a una celda vecina libre |

Los empujones no cuestan energía y nunca se aplican a los ladrones. Con la misma semilla, las tres condiciones parten del mismo mundo exacto cuando llegan los ladrones. Cada una se repite con ladrones desarmados. 4 semillas.

**Resistencia:** residentes con ladrones armados entre residentes con ladrones desarmados, media de las 4 semillas.

**Población evaluable:** en `none`, conserva de media al menos 800 residentes con ladrones desarmados y no se extingue sola en ninguna semilla.

## Medida y criterio

**Validez:** al menos 35 poblaciones evaluables, y más empujones por residente y tick en `random` que en `avoid`.

**Principales,** binomial bilateral por poblaciones, umbral p < 0,025 cada una:

1. `avoid` resiste más que `none`. **Predigo** que sí.
2. `avoid` resiste más que `random`. **Predigo** que sí.

| Resultado | Conclusión |
|---|---|
| Las dos se cumplen | Protege moverse en el momento oportuno, no moverse más |
| Solo la 1 | Moverse protege, sin distinguir cuándo |
| Falla la 1 | La correlación no se debe a apartarse de los vecinos |

**Secundarias:**

- `random` frente a `none`, bilateral. Predigo que no resiste más.
- La correlación en estas poblaciones nuevas: rasgo `fleeing` (cuánto se mueven las que tienen vecinos frente a las que no) con la resistencia en `none`. Predigo Spearman > 0,5.

**Descriptivo:** resistencia mediana y residentes finales por condición.

## Límites conocidos

- El empujón es externo y gratuito. Muestra qué protegería, no que la evolución pueda alcanzarlo.
- Los empujados pueden acabar junto a otro vecino.
- Un solo linaje de ladrones, que evolucionó sin víctimas que se aparten.

## Piloto

Con 12 poblaciones viejas del 016 y 2 semillas:

- Primer intento, descartado: insertar una instrucción de movimiento en el genoma. Rompía muchos programas y apenas cambiaba el movimiento.
- `random` no mejoró la resistencia. `avoid` la llevó por encima de 0,8 en las 12, con la mitad de empujones.

La probabilidad 0,3 se eligió ahí. Esas poblaciones no entran en la prueba.

## Ejecución

```sh
seq 17001 17060 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/018-moverse-protege/run.ts
node experiments/018-moverse-protege/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22, en 6 minutos. Datos en `results.json`.

**Validez:** se cumple. 47 poblaciones evaluables, y 0,27 empujones por residente y tick en `random` frente a 0,13 en `avoid`.

| Condición | Resistencia mediana | La más baja | Conservan menos del 20 % |
|---|---|---|---|
| `none` | 0,34 | 0,00 | 17 de 47 |
| `random` | 0,24 | 0,01 | 20 de 47 |
| `avoid` | 0,97 | 0,72 | 0 de 47 |

- **Principal 1,** `avoid` frente a `none`: 47 de 47, p = 1e-14.
- **Principal 2,** `avoid` frente a `random`: 47 de 47, p = 1e-14.
- **Secundaria,** `random` frente a `none`: resiste más en 15 de 47, p = 0,019. No ayuda, y más bien perjudica.
- **Correlación en poblaciones nuevas:** `fleeing` 0,75 y `moving` 0,76 con la resistencia. Se repite la pista del 016.

## Conclusión

**Las dos predicciones se cumplen: protege apartarse en el momento oportuno, no moverse más.** Con la mitad de empujones, bien colocados, casi todas las poblaciones aguantan. Un robo rentable necesita que la víctima siga ahí en el turno siguiente.

La correlación con `moving` engañaba: aumentar el movimiento sin más no aumenta la resistencia. Los dos rasgos van muy unidos, y por eso hacía falta intervenir.

**Límite principal:** el empujón es gratuito, perfecto y externo. No muestra que un genoma pueda hacerlo pagando los turnos que cuesta mirar y moverse. Es la pregunta del 019.
