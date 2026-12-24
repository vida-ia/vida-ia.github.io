# 034: ¿Piden conductas distintas las migajas y los banquetes?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar. Spec: `docs/superpowers/specs/2026-12-22-zonas-design.md`.

## Pregunta

Dos mundos reciben la misma energía, uno en paquetes de 10 y otro en paquetes de 100, diez veces menos frecuentes. Poblaciones que evolucionan aisladas en uno y en otro, ¿acaban siendo relativamente mejores cada una en el suyo?

Es la puerta del 035: si no hay diferencia, estas zonas no sirven para estudiar la especialización.

## Diseño

- **Mundos:** 64 × 128, máximo de 1.000 por celda, ancestro, reglas de `baseline` y mutaciones, 100.000 ticks.
- **Parejas:** 40 (34001 a 34040). Cada una tiene un mundo de migajas y otro de banquetes.
- **Control:** el mismo mundo de migajas contra otro mundo de migajas (34501 a 34540).
- **Trasplante:** 50 genomas al azar de cada población compiten sin mutaciones durante 5.000 ticks, en un mundo de migajas y en otro de banquetes. Son 6 repeticiones por ambiente, promediadas: la unidad es la pareja.
- **Ventaja local:** proporción del grupo de migajas en migajas, menos su proporción en banquetes.

## Criterio

**Validez:** en el control, la ventaja local no se inclina a un lado (binomial, p ≥ 0,05). Los empates exactos no cuentan. Además hacen falta al menos 30 parejas en las que nadie haya muerto.

Dos pruebas principales, binomial bilateral por parejas, umbral p < 0,025 cada una:

1. **Ventaja local positiva** en la mayoría de las parejas. **Predigo** que sí.
2. **Especialización fuerte:** en la mayoría de las parejas, cada grupo supera el 50 % en su casa. **Predigo** que sí.

| 1 | 2 | Conclusión |
|---|---|---|
| Sí | Sí | Las zonas piden conductas distintas y nadie es mejor en todo. Se construye el 035 |
| Sí | No | Hay adaptación al lugar, pero no se demuestra que cada grupo gane en su casa. Se construye el 035 |
| No | Cualquiera | La puerta se cierra: estas zonas no sirven para la pregunta |

## Límites conocidos

- Compiten poblaciones enteras: no dice qué parte del programa marca la diferencia.
- Un único contraste de tamaños, 10 frente a 100.
- El control solo compara mundos de migajas entre sí, no de banquetes.

## Piloto

Con 16 parejas aparte (34901 a 34916): ventaja positiva en 16, mediana 0,93; cada grupo gana en su casa en 12. En el control, positiva en 7 de 16. Antes del piloto esperaba poca diferencia, porque acabar la comida de una celda no cuesta nada con migajas. Me equivocaba.

## Ejecución

```sh
D=experiments/034-migajas-y-banquetes
for i in $(seq 34001 34040); do echo $i crumbs; echo $i feasts; echo $((i+500)) crumbs; done | xargs -P 4 -L 1 node --max-old-space-size=256 $D/evolve.ts
seq 34001 34040 | xargs -P 4 -L 1 node --max-old-space-size=256 $D/measure.ts
node $D/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

**Validez:** se cumple. En el control la ventaja local es positiva en 25 de 40 parejas, p = 0,15. Las 40 parejas son medibles.

| Migajas contra banquetes | Parejas | p | Umbral |
|---|---|---|---|
| Ventaja local positiva (principal 1) | 35 de 39 | 3e-7 | 0,025 |
| Cada grupo gana en su casa (principal 2) | 27 de 40 | 0,038 | 0,025 |

La ventaja local mediana es 0,82; en el control, 0,005. En la pareja mediana, los criados con migajas son el 96 % de los supervivientes en su casa y el 0,4 % entre banquetes.

En las parejas donde no gana cada uno en su casa, un mismo grupo domina en los dos sitios. A veces es el de migajas y a veces el de banquetes: hay poblaciones que resultan mejores en todo.

## Conclusión

**Se cumple la primera predicción y la segunda no llega al umbral.** Cada población está adaptada a cómo le llega la comida, pero no se demuestra que en la mayoría de las parejas gane cada una en su casa. Según lo prerregistrado, la puerta queda abierta: se construye el 035.
