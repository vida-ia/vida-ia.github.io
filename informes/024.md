# 024: ¿Acaba el reflejo con el robo?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

La evolución no encontró el reflejo por su cuenta (023), pero a quien lo tiene le sale a cuenta (022). Si toda la población inicial nace con él, ¿desaparece el robo? ¿Y se conserva el reflejo después?

## Diseño

Mundos con mutaciones normales, 50.000 ticks. Todos los fundadores son iguales y saben atacar:

| Condición | Fundador | Mordisco |
|---|---|---|
| `skittish` | Se aparta al perder energía de golpe | 30 |
| `frozen` | Gasta lo mismo y se queda. Se diferencia en un byte | 30 |
| `skittishHarmless` | Se aparta | 1: robar no sirve |

50 semillas nuevas (24001 a 24050), las mismas en las tres condiciones.

**Robo:** parte de la energía ganada que viene de robar, en ventanas de 10.000 ticks. La medida principal es la de los últimos 20.000.

**Reacción:** el ensayo del 023, con 50 genomas repartidos por la población y 20 semillas, en los ticks 2.000 y 50.000.

## Criterio

**Validez:** en `frozen`, la mediana del robo final es ≥ 2 %. Si no, no hay robo que reducir.

**Principal:** en cuántas semillas hay menos robo final en `skittish` que en `frozen`. Binomial bilateral, p < 0,05. **Predigo** que en la mayoría.

| Resultado | Conclusión |
|---|---|
| Mayoría, p < 0,05 | Una defensa que beneficia a cada individuo reduce el robo de todo el mundo |
| Minoría, p < 0,05 | Refutada: la defensa alimenta el robo |
| Sin diferencia significativa | No concluyente |

**Secundarias:**

- Mundos casi sin robo al final (< 1 %) en `skittish` y en `frozen`. Fisher. Predigo más en `skittish`.
- Dentro de `skittish`, la reacción es menor en el tick 50.000 que en el 2.000. Predigo que en la mayoría: sin ladrones, el reflejo sobra y se pierde.
- Reacción final en `skittish` frente a `skittishHarmless`. Sin predicción.

## Límites conocidos

- `frozen` está a un byte de `skittish`, así que la evolución puede encontrar el reflejo desde ahí. Eso iría en contra de la predicción.
- La reacción es ruidosa en programas evolucionados: otros cambios de conducta también cuentan (023).
- Los ladrones y las víctimas son los mismos programas.
- Que nazcan con el reflejo es una ayuda externa.

## Piloto

Con las semillas 1 a 8 hasta el tick 30.000: el robo de los últimos 10.000 ticks quedó en el 1 % o menos en 6 de 8 mundos `skittish` y en ninguno de los 8 `frozen`. El reflejo no se perdió con claridad.

## Ejecución

```sh
seq 24001 24050 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/024-fin-del-robo/run.ts
node experiments/024-fin-del-robo/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22, en 16 minutos. Datos en `results.json`.

- **Validez: no se cumple.** En `frozen`, la mediana del robo final es del 1,4 %, y se pedía al menos un 2 %. El robo también se apaga en los mundos de control.
- **Principal:** menos robo final en `skittish` en 29 de 50 semillas, p = 0,32.
- **Casi sin robo al final:** 28 mundos `skittish` y 23 `frozen`. Fisher, p = 0,42.
- **El reflejo se debilita:** la reacción es menor al final que al principio en 33 de 50, p = 0,033. Mediana de 0,42 a 0,30.
- **Frente a `skittishHarmless`:** reacción final menor en 31 de 50, p = 0,12.

## Conclusión

**No interpretable según el control de validez, y sin indicios a favor en la medida principal.** No se puede decir que el reflejo acabe con el robo. El piloto, con 6 de 8 mundos frente a ninguno, exageró mucho la diferencia.

**Observaciones posteriores, no prerregistradas:**

- El robo cae antes con el reflejo: es menor en `skittish` en 34, 35 y 33 de 50 semillas en las tres primeras ventanas, y en 29 y 28 en las dos últimas. Hay que repetirlo con semillas nuevas.
- El robo se apaga en muchos mundos sin necesidad de nacer con el reflejo. En 14 mundos `frozen`, la mayoría de los genomas ya no tiene ninguna instrucción de ataque.
