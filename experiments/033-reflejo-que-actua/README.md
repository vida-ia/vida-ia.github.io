# 033: ¿Compensa un reflejo que sí actúa?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 032 el reflejo perdía en las poblaciones evolucionadas, pero en casi la mitad estaba injertado donde no actuaba. Si se pone donde sí actúa, ¿compensa?

## Qué cambia respecto al 032

- **Lugar del injerto:** donde huir adelanta más la salida tras un mordisco, comparado a la vez con `original` y con `frozen`. Se elige con 40 semillas y se vuelve a medir con otras 200.
- **Filtro:** solo se siembra si en esa segunda medida el adelanto es ≥ 0,3 turnos. Se decide antes de competir.
- **Poblaciones nuevas:** 200 mundos (35001 a 35200), evolucionados como en el 030 con su `run.ts`. Muchos no pasarán el filtro.
- **Control:** 80 mundos de fundadores nuevos (36001 a 36080).

Lo demás es igual: 30 % de cada tipo, 1.000 ticks de asentamiento y 5.000 de competición, mutaciones, 4 repeticiones por mundo evolucionado.

## Criterio

**Validez, y puerta:** en el control, `skittish` supera a `original` en la mayoría (binomial, p < 0,05). Se mira antes de sembrar en los evolucionados. Además hacen falta al menos 60 mundos que pasen el filtro.

**Principal:** `skittish` frente a `original` en los evolucionados, binomial bilateral por mundos, p < 0,05. **Predigo** que gana `original`, como en el 032.

| Resultado | Conclusión |
|---|---|
| Gana `original` | Ni siquiera donde actúa compensa este reflejo |
| Gana `skittish` | Donde cabe, les serviría: en esos mundos falta encontrarlo |
| Sin mayoría significativa | No se distingue; el 032 no se puede extender a los reflejos que actúan |

**Secundario:** `skittish` frente a `frozen`; predigo que gana `skittish`.

**Descriptivo:** cuántas poblaciones no pasan el filtro, es decir, dónde este reflejo no tiene nada que adelantar.

## Límites conocidos

- Los del 032: un reflejo concreto, puesto en un genoma ajeno y adaptado sin él.
- Con unos 80 mundos y una proporción real del 35 %, la prueba principal saldría unas siete de cada diez veces.
- El filtro mide a un organismo solo, sin vecinos.

## Piloto

Con los mundos del 030, dos repeticiones: de 53 medibles, 23 pasan el filtro, y en ellos `skittish` supera a `original` en 8 y a `frozen` en 15. Control con semillas aparte: 7 de 16 y luego 65 de 80.

También se descartó la primera sospecha, el límite de 16 instrucciones por turno: el injerto hace perder el 0,7 % de los turnos de mediana, y subiendo el límite a 64 el reflejo sigue ganando a `original` solo en 11 de 36 mundos (7 con el límite normal).

## Ejecución

```sh
R=experiments/033-reflejo-que-actua
seq 36001 36080 | xargs -P 4 -L 1 node --max-old-space-size=256 $R/run.ts
node $R/analyze.ts --control
seq 35001 35200 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/030-sin-escalon/run.ts
seq 35001 35200 | xargs -P 4 -L 1 node --max-old-space-size=256 $R/run.ts
node $R/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

**Validez:** se cumple. En el control, `skittish` supera a `original` en 54 de 80 mundos (p = 0,002), mirado antes de sembrar en los evolucionados. Pasan el filtro 85 mundos.

| `skittish` gana a | Evolucionados | p | Fundadores (control) | p | Entre grupos, p |
|---|---|---|---|---|---|
| `original` (principal) | 35 de 85 | 0,13 | 54 de 80 | 0,002 | 0,001 |
| `frozen` (secundaria) | 64 de 84 | 2e-6 | 56 de 79 | 0,0003 | 0,48 |

**Fuera del filtro:** en 101 de las 186 poblaciones medibles, el mejor lugar no llega a adelantar 0,3 turnos. En 38 de ellas el genoma ya se va en menos de 1,3 turnos. Otras 14 no se pudieron medir: 5 sin registros libres y 9 porque el ensayo no daba datos.

## Conclusión

**Predicción fallida: no hay mayoría significativa.** Donde el reflejo actúa, no se distingue si compensa o no. No confirma la pérdida clara del 032, que en parte venía de injertos que no actuaban. Tampoco hay ningún indicio de que se extienda.

Lo que sí queda claro:

- **Huir protege también en genomas evolucionados:** gana a la copia que paga lo mismo y se queda.
- **Les sirve menos que al fundador** (p = 0,001, comparación descriptiva).
- **En algo más de la mitad de las poblaciones este reflejo no tiene casi nada que adelantar,** se ponga donde se ponga.
