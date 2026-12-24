# 013: Si les doy la vista, ¿surgen más ladrones?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

Según el 012, robar exige vista y ataque a la vez, encajados sin romper el programa. Si eso es lo que frena a los ladrones, una población que nace a una sola mutación de robar debería producirlos mucho más a menudo.

## Diseño

El ancestro con cuatro instrucciones añadidas y los saltos ajustados (`experiments/founders.ts`). Dos grupos de 80 mundos `baseline`, mutación normal, 100.000 ticks:

| Grupo | Semillas | Instrucciones añadidas |
|---|---|---|
| `sighted` | 13001 a 13080 | `RAND`, `SENSE_ORG`, `JZ`, `NOP`: mira y no hace nada |
| `plain` | 14001 a 14080 | `RAND`, `NOP`, `NOP`, `NOP`: ni mira ni hace nada |

Ninguno roba al empezar. Un test comprueba que, sin mutación, los dos se comportan exactamente igual. La diferencia es que en `sighted` basta cambiar el último `NOP` por `ATTACK` para tener un ladrón que mira antes de atacar.

**Mundo ladrón:** alguna ventana de 20.000 ticks con robo ≥ 5 %, como en los anteriores.

## Medida y criterio

**Principal:** proporción de mundos ladrones, prueba exacta de Fisher bilateral, umbral p < 0,05. **Predigo** más en `sighted`.

| Resultado | Conclusión |
|---|---|
| Más en `sighted`, p < 0,05 | Apoya que reunir y encajar las piezas es lo que frena a los ladrones |
| Menos en `sighted`, p < 0,05 | Refutada |
| Sin diferencia significativa | No concluyente. Si la proporción es igual o menor que en `plain`, va contra la predicción |

**Descriptivo:** momento del surgimiento y cuántos siguen robando en la última ventana.

## Límites conocidos

- Con 80 mundos por grupo se detecta bien un efecto grande (del 5 % al 20 %), no uno de ×2.
- La vista que no sirve puede perderse antes de que llegue el ataque. Eso juega en contra de la predicción.
- `plain` no es el ancestro original: tiene cuatro instrucciones más. Su proporción no es comparable directamente con la del 010.

## Piloto

Semillas 9001 a 9004, 60.000 ticks. La variante con el `ATTACK` ya puesto mantiene entre el 8 % y el 16 % de robo al final en las cuatro, así que robar es viable en este fundador. De `sighted` y `plain` solo se miraron la población y los nacimientos.

## Ejecución

```sh
for i in $(seq 1 80); do echo "sighted $((13000 + i))"; echo "plain $((14000 + i))"; done |
  xargs -P 4 -L 1 node --max-old-space-size=256 experiments/013-vista-de-serie/run.ts
node experiments/013-vista-de-serie/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Los 160 mundos llegaron a 100.000 ticks sin extinciones. Datos en `results.json`.

| | `sighted` | `plain` |
|---|---|---|
| Mundos ladrones | 38 de 80 (47,5 %) | 6 de 80 (7,5 %) |
| Siguen robando en la última ventana | 32 | 4 |
| Surgidos en cada ventana de 20.000 ticks | 3, 17, 11, 3, 4 | 0, 0, 1, 2, 3 |

**Principal:** p = 1,2 × 10⁻⁸.

## Conclusión

**Predicción cumplida, con un efecto grande.** Dar la vista ya encajada, sin que cambie nada del comportamiento inicial, multiplica por seis los mundos ladrones. Apoya que lo que los frena es reunir y encajar las piezas, y no que robar compense poco.

**Lo que no explica:** 42 de los 80 mundos `sighted` no llegaron a ser ladrones pese a empezar a una sola mutación. Dos explicaciones posibles, sin comprobar:

- La vista inútil se pierde antes de que llegue el ataque.
- El mutante aparece, pero al ser uno solo se pierde por azar.

**Límite:** se probó una forma concreta de ver y atacar, encajada a mano en el ancestro. El resultado muestra que acercar el robo lo hace más frecuente; no que todos los ladrones naturales sigan ese camino.
