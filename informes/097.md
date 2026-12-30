# 097: ¿Se estropean también sin mutación?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Algunas poblaciones ya adaptadas acaban claramente peor cuando empiezan a mezclarse, y casi todas ellas están estropeadas de verdad (095, 096). ¿Basta la mezcla para deshacer lo que había, o hace falta que sigan llegando mutaciones?

## Antecedentes

- El 095 y el 096, de los que sale la pregunta.
- El 086: sin mutación, la mezcla deshace una mejora que empieza siendo rara. Aquí la población ya está adaptada, y lo bueno es común.
- No he buscado trabajos nuevos.

## Diseño

200 mundos nuevos (semillas 97001 a 97200), con la vida del 095 hasta **el punto de partida**: 25.000 ticks con un solo padre y migajas, y 40.000 con banquetes, siempre con mutación. Desde ahí, tres futuros de 40.000 ticks:

- **Mezcla con mutación,** como en el 095 y el 096.
- **Mezcla sin mutación:** cada cría se mezcla con un vivo al azar, y nada más cambia los programas.
- **Un solo padre sin mutación:** solo se seleccionan los programas que ya había. Sirve de referencia.

Cada futuro se enfrenta al punto de partida en los duelos del 095, a solas. Si un futuro se extingue, cuenta como que pierde con cero.

**Empeora claramente:** deja como mucho uno de cada cuatro descendientes.

## Qué he visto antes de lanzar

Cuarenta mundos de ensayo (97901 a 97940), que no se usan:

- Empeoran claramente 12 mezclándose con mutación y 1 sin ella. Ese mundo empeora de las dos formas, y también con un solo padre: casi toda su población era estéril ya al partir.
- Mezclándose sin mutación se gana al punto de partida en 33 de 40.
- **Programas distintos por cada cien vivos:** 24 al partir, 94 mezclándose con mutación y menos de 1 en los dos futuros sin ella.

## Criterio

**Validez:** hacen falta 170 mundos con todas las comparaciones terminadas. **Control positivo:** el punto de partida gana a la población de antes del cambio de comida en al menos 7 de cada 10.

Dos pruebas principales, binomiales y bilaterales, umbral p < 0,025 cada una:

1. **¿Hace falta la mutación?** Entre los mundos en que solo uno de los dos futuros mezclados empeora claramente, cuál es. **Predigo** que casi siempre el que tiene mutación.
2. **¿Y sin ella?** Mundos en que la población que se mezcla sin mutación gana a su punto de partida. **Predigo** que la mayoría.

**Potencia:** la primera, con 20 mundos en que solo empeora uno y nueve de cada diez del mismo lado, 96 %. La segunda, con 200 mundos, 98 % si la proporción real es de 65 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| El de mutación | Gana la mayoría | La mezcla sola no estropea una población adaptada: hace falta que sigan llegando mutaciones |
| El de mutación | Pierde la mayoría, o no se ve | La mutación agrava, pero la mezcla sola tampoco conserva |
| No se ve, o el que no muta | Cualquiera | Basta la mezcla |

Si la primera no llega al umbral, digo cuántos empeoran de cada forma y queda sin decidir.

**Secundarias, sin umbral:** empeoramientos y mejoras claras de cada futuro, victorias contra el punto de partida, extinciones, estériles, programas distintos por cada cien vivos, y el duelo de la mezcla sin mutación con cada bando mezclándose entre los suyos.

## Límites conocidos

- Sin mutación la variedad se agota. Con casi todos iguales, mezclarse ya no cambia nada, así que esa mezcla solo actúa de verdad al principio.
- Por eso, si se cumple lo que predigo, no sabré si las mutaciones son malas por sí mismas o si solo dan a la mezcla piezas que no encajan.
- Falta un futuro con un solo padre y mutación. Es el del 095, donde no empeoró claramente ninguno de 200, pero con otras semillas.

## Ejecución

```sh
seq 97001 97200 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/097-sin-mutacion/run.ts
node experiments/097-sin-mutacion/analyze.ts
```

## Resultados

Ejecutado la noche del 2026-12-29 al 30. El equipo se suspendió unos 20 minutos y los mundos a medias siguieron después donde estaban. Veinte de los 200 se repitieron en otra máquina y salieron idénticos byte a byte. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 200 mundos; pedía 170. **Control positivo:** el punto de partida gana a la población de antes del cambio en 196 de 199.

1. **¿Hace falta la mutación? Casi siempre.** Empeora claramente solo la que muta en 33 mundos, y solo la que no muta en 8, p = 0,0001. Predicción cumplida.
2. **¿Y sin ella?** La que se mezcla sin mutación gana a su punto de partida en 144 de 200, p = 4e-10. Predicción cumplida.

| Contra el punto de partida, de 200 mundos | Mezcla con mutación | Mezcla sin mutación | Un padre sin mutación |
|---|---|---|---|
| Gana | 124 | 144 | 167 |
| Mejora clara | 90 | 48 | 58 |
| Empeora claramente | 37 | 12 | 2 |
| Programas distintos por cada cien vivos | 94 | 0,4 | 0,1 |

Al partir había 23 programas distintos por cada cien vivos.

## Conclusión

**Lo que estropea casi siempre es mezclar mientras siguen llegando mutaciones.** Pero la mezcla sola no es inocente: sin mutación empeora claramente en 12 mundos, contra 2 con un solo padre. En el ensayo solo había visto uno. Es un recuento secundario, sin umbral.

**La mutación da y quita.** Mezclándose con ella hay más empeoramientos claros, 37 contra 12, y también más mejoras claras, 90 contra 48.

**Lo que no prueba:**

- Si las mutaciones son malas por sí mismas o solo dan a la mezcla piezas que no encajan.
- Que tener casi todos los programas distintos sea la causa. Va junto con el daño, pero no lo he cambiado a propósito.

**Siguiente paso posible:** dejar de mezclarse. Si una población estropeada se recupera eligiendo solo entre los programas que ya tiene, lo bueno seguía ahí, sin poder imponerse.
