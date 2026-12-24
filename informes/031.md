# 031: Si se les regala el reflejo, ¿se extiende?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

Con la longitud gratis de verdad, la evolución no llega al reflejo (030). ¿Es porque no lo encuentra, o porque a esas poblaciones no les serviría? El 028 solo probó que compensa en el fundador.

## Diseño

**Mundos:** las poblaciones finales del 030, de la 30017 a la 30060. Las 16 primeras se usaron en el piloto y quedan fuera.

**Injerto** (`implant.ts`): 13 instrucciones, de las que 7 se ejecutan si no hay mordisco. Recuerda la energía de la pasada anterior y, si ha caído entre 21 y 45, hace un movimiento extra. Los saltos del genoma se ajustan y solo usa registros que el código alcanzable no toca. Dar a luz quita más energía y no lo dispara.

- **Genoma:** el más común de cada mundo que tenga dos registros libres.
- **Lugar:** donde el genoma deja antes su casilla tras un mordisco. Se elige con el ensayo de reacción, sin mirar cómo compite.

**Siembra:** se restaura la población (la comida del suelo no se guardó y empieza a cero), pasan 1.000 ticks y se convierte un 5 % de los vivos en cada tipo: `skittish` (huye), `frozen` (paga lo mismo y se queda; un byte de diferencia) y `original` (el genoma sin injerto). 3.000 ticks después, con mutaciones, se cuentan los descendientes. Son 4 repeticiones por mundo, sumadas: la unidad es el mundo.

**Control positivo:** lo mismo en 40 mundos nuevos de fundadores `armed` (31001 a 31040).

## Criterio

**Validez:** en el control, `skittish` deja más descendientes que `original` en la mayoría de los mundos (binomial, p < 0,05). Si no, el injerto no sirve y no se interpreta. También hacen falta al menos 30 mundos evolucionados medibles.

Dos pruebas principales en los evolucionados, binomial bilateral por mundos, umbral p < 0,025 cada una:

1. **`skittish` frente a `original`.** **Predigo** que gana `original` en la mayoría.
2. **`skittish` frente a `frozen`.** **Predigo** que gana `skittish` en la mayoría.

| 1 | Conclusión |
|---|---|
| Gana `skittish` | Les serviría: lo que falta es encontrarlo |
| Gana `original` | Este reflejo no les compensa: no hace falta la dificultad de encontrarlo para explicar que no esté |
| Sin mayoría significativa | No hay indicios de que les sirva; no se distingue |

La 2 dice si huir protege una vez pagado el coste de vigilar.

## Límites conocidos

- Es un reflejo concreto, escrito por mí y puesto en un genoma ajeno. Uno que evolucionara dentro podría encajar mejor.
- El genoma injertado está adaptado sin el injerto: `original` juega en casa.
- Los mundos sin robo también cuentan, y ahí no hay de qué huir.
- Exigir registros libres deja fuera parte de los genomas.

## Piloto

Con 14 mundos evolucionados medibles de 16, `skittish` superó a `original` en 4 y a `frozen` en 10. En 12 mundos de fundadores, a `original` en 8 y a `frozen` en 10. El piloto también llevaba un relleno de 13 instrucciones inertes que se hundía: se ejecutan todas y agotan las 16 por turno. No es un control de lo que cuesta el reflejo y se ha quitado.

Un primer bloque, sin distinguir los partos, perdía más: la falsa alarma le costaba un turno en cada cría.

## Ejecución

```sh
(seq 30017 30060; seq 31001 31040) | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/031-siembra/run.ts
node experiments/031-siembra/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

**Validez: no se cumple.** En el control, `skittish` supera a `original` en 24 de 40 mundos, p = 0,27. Hay 39 mundos evolucionados medibles de 44, suficientes.

| `skittish` gana a | Evolucionados | p | Fundadores (control) | p |
|---|---|---|---|---|
| `original` | 13 de 38 | 0,07 | 24 de 40 | 0,27 |
| `frozen` | 23 de 36 | 0,13 | 31 de 40 | 0,0007 |

Los empates no cuentan. Tras un mordisco, el genoma evolucionado deja su casilla en 1,9 turnos de mediana, y con el injerto en 1,1.

## Conclusión

**No se interpreta: el ensayo no distingue ni siquiera donde esperaba una ventaja.** Aunque el control hubiera salido, ninguna de las dos pruebas principales llega al umbral. Las dos van en el sentido predicho, pero eso no es un resultado.

Lo único claro es que, en el fundador, huir gana a pagar lo mismo y quedarse. No demuestra que tenerlo compense, el mismo matiz que ya hizo falta en el 026.

**Posibles causas, sin comprobar:** se siembra solo un 5 % de cada tipo, y con tan pocos el azar pesa mucho. Además, este injerto no es el reflejo del 028, y puede que su vigilancia cueste más.
