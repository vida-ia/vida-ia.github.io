# 032: Si se les regala el reflejo, ¿se extiende? Con potencia

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

La del 031, que no se pudo interpretar porque falló su control: ¿le serviría el reflejo a una población evolucionada, si lo tuviera?

## Qué cambia respecto al 031

- **Siembra del 30 % de cada tipo,** no del 5 %, para que pese menos el azar. Quedan sin tocar un 10 % de los residentes.
- **5.000 ticks** tras la siembra, no 3.000.
- **Poblaciones nuevas:** 80 mundos (32001 a 32080), evolucionados como en el 030 con su mismo `run.ts`.
- **Control mayor:** 80 mundos de fundadores `armed` (33001 a 33080), uno por semilla.

El injerto, la elección del genoma y del lugar, los tres tipos (`skittish`, `frozen`, `original`), las mutaciones y las 4 repeticiones por mundo evolucionado no cambian.

## Criterio

**Validez, y puerta:** en el control, `skittish` deja más descendientes que `original` en la mayoría de los mundos (binomial, p < 0,05). Se mira antes de sembrar en las poblaciones evolucionadas. Si falla, no se siembra. También hacen falta al menos 60 mundos evolucionados medibles.

Dos pruebas principales en los evolucionados, binomial bilateral por mundos, umbral p < 0,025 cada una:

1. **`skittish` frente a `original`.** **Predigo** que gana `original` en la mayoría.
2. **`skittish` frente a `frozen`.** **Predigo** que gana `skittish` en la mayoría.

| 1 | Conclusión |
|---|---|
| Gana `skittish` | Les serviría: lo que falta es encontrarlo |
| Gana `original` | Este reflejo no les compensa: no hace falta la dificultad de encontrarlo para explicar que no esté |
| Sin mayoría significativa | No hay indicios de que les sirva; no se distingue |

**Descriptivo:** Fisher entre evolucionados y fundadores en cada prueba.

## Límites conocidos

- Es un reflejo concreto, escrito por mí y puesto en un genoma ajeno. Uno que evolucionara dentro podría encajar mejor.
- El genoma injertado está adaptado sin el injerto: `original` juega en casa.
- Con el 90 % de la población convertida en copias de un solo genoma, se pierde casi toda la variedad del mundo. El robo que haya depende de ese genoma.
- Los mundos sin robo también cuentan.

## Piloto

Solo del control, con 40 mundos y semillas aparte (32901 a 32940). Con mutaciones y 5.000 ticks, `skittish` superó a `original` en 31 y a `frozen` en 33. Se miraron también 1.000 y 3.000 ticks y la versión sin mutaciones (entre 23 y 30 frente a `original`), y elegí la mejor: el control puede salir peor que en el piloto. Si la ventaja real fuera del 70 % de los mundos, con 80 el control saldría en torno al 94 % de las veces.

## Ejecución

```sh
R=experiments/032-siembra-con-potencia
seq 33001 33080 | xargs -P 4 -L 1 node --max-old-space-size=256 $R/run.ts
node $R/analyze.ts --control
seq 32001 32080 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/030-sin-escalon/run.ts
seq 32001 32080 | xargs -P 4 -L 1 node --max-old-space-size=256 $R/run.ts
node $R/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

**Validez:** se cumple. En el control, `skittish` supera a `original` en 54 de 78 mundos (p = 0,0009; 2 empates). Se miró antes de sembrar en los evolucionados. De estos, 69 de 80 son medibles.

| `skittish` gana a | Evolucionados | p | Fundadores (control) | p | Entre grupos, p |
|---|---|---|---|---|---|
| `original` (principal 1) | 19 de 69 | 0,0002 | 54 de 78 | 0,0009 | 5e-7 |
| `frozen` (principal 2) | 47 de 69 | 0,004 | 59 de 78 | 6e-6 | 0,36 |

Turnos medianos hasta dejar la casilla tras un mordisco, en los evolucionados: `original` 2,0, `skittish` 1,25, `frozen` 1,6.

**Mirado después:** en los 50 mundos con robo ≥ 5 % tras la siembra, `skittish` gana a `original` en 11. No es que falten ladrones.

## Conclusión

**Se cumplen las dos predicciones. En las poblaciones evolucionadas, este reflejo no compensa, aunque huir proteja.** Se extiende menos que el mismo genoma sin él en 50 de 69 mundos. El mismo bloque sí compensa en el fundador.

No hace falta suponer que la evolución no lo encuentra: aunque se lo den, tiende a perder. No demuestra que ningún reflejo compensara; uno que encajara mejor en cada genoma podría costar menos.

**Sin explicar:** por qué el mismo bloque compensa en el fundador y no en los evolucionados.

## Un matiz al 030

Estas 80 poblaciones se evolucionaron con las reglas del 030, y reaccionan 6 (32010, 32018, 32036, 32038, 32060 y 32064), cuando en el 030 no lo hacía ninguna. Juntas son 6 de 140, frente a 1 de 140 en el 017: p = 0,12, comparación no prerregistrada.

Leí el programa más común de cuatro de ellas. Ninguno guarda su energía anterior para compararla: su conducta depende de la que tienen en ese momento, y un mordisco los hace cruzar un umbral. Los de 32038 (72 instrucciones) y 32064 (220) no los he leído.

## Corrección (añadida al preparar el 033)

**La conclusión iba demasiado lejos.** En 32 de los 69 mundos evolucionados, `skittish` y `frozen` dejan la casilla igual de pronto (menos de 0,05 turnos de diferencia): el injerto quedó donde huir no cambia nada. Elegí el lugar por lo pronto que se iba el genoma, y eso también premia los sitios donde el bloque solo altera el ritmo del programa.

Donde huir ahorra al menos 0,5 turnos (27 mundos), `skittish` gana a `original` en 12 y a `frozen` en 22. Con esos datos no se puede decir que un reflejo que actúa no compense. Lo que sí vale: tal como se injertó, se extiende menos que el original. El 033 lo repite eligiendo lugares donde el reflejo actúa.
