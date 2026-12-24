# 029: ¿Encuentra la evolución el reflejo si la longitud es gratis?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

Con las reglas normales, la evolución no encontró el reflejo (023) y lo habría eliminado (026). Si la longitud es gratis, el reflejo compensa (028). ¿Basta eso para que aparezca?

## Diseño

60 mundos nuevos (29001 a 29060), con mutaciones normales, robo y el fundador `armed`, durante 100.000 ticks. Reproducirse cuesta 25 a todos, como en el 028.

**Comparación:** las 140 poblaciones con robo del 017, que evolucionaron igual pero con el precio normal. Ya medidas en el 023: reacciona 1 de 140. No son simultáneas, pero la simulación es determinista y no ha cambiado.

**Medida:** el ensayo del 023, sin cambios: 100 genomas por población, 40 semillas. Una población **reacciona** si se ahorra ≥ 0,2 turnos de media tras perder 30 de energía.

## Criterio

**Validez:** robo acumulado ≥ 2 % en al menos 40 de los 60 mundos. Sin robo no hay de qué defenderse.

**Principal:** proporción de poblaciones que reaccionan, frente a 1 de 140. Fisher bilateral, p < 0,05. **Predigo** que no habrá diferencia: que algo compense no basta para que se encuentre, y un reflejo necesita al menos 5 instrucciones coordinadas.

| Resultado | Conclusión |
|---|---|
| Más que en el 017, p < 0,05 | El precio era lo que impedía que apareciera |
| Sin diferencia significativa | No hay indicios de que baste con quitar el precio |

Para llegar a p < 0,05 harían falta al menos 4 mundos de 60.

**Revisión obligatoria:** de cada población que reaccione, se mira el programa más común, porque en el 023 las dos excepciones no eran reflejos.

**Descriptivo:** longitud mediana de los genomas en los dos grupos.

## Límites conocidos

- Los del 023: no detecta reacciones que exijan ver a alguien, y otros cambios de conducta también cuentan.
- Genomas más largos ofrecen más sitio a las mutaciones, y también más conducta que puede reaccionar por casualidad.
- 100.000 ticks pueden ser pocos.

Sin piloto.

## Ejecución

```sh
seq 29001 29060 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/029-evolucion-sin-precio/run.ts
node experiments/029-evolucion-sin-precio/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22, en 9 minutos. Datos en `results.json`.

- **Validez:** se cumple. 55 de 60 mundos con robo acumulado ≥ 2 %.
- **Principal:** reaccionan 2 de 60 poblaciones (29024 y 29040), frente a 1 de 140 en el 017. Fisher, p = 0,21.
- **Reacción mediana:** 0.
- **Longitud mediana de los genomas:** 27 instrucciones, frente a 26 con el precio normal.

**Revisión de las dos que reaccionan:** en el programa más común de cada una hay un umbral de energía de 120 que separa reproducirse de comer y moverse, como en las excepciones del 023. En ninguno veo una comparación útil con la energía que tenía antes. No cuentan como reflejos claros.

## Corrección (añadida al preparar el 030)

**En este experimento la longitud no era gratis.** Quité lo que cuesta reproducir cada instrucción, pero no el escalón del metabolismo: con 33 instrucciones se paga 1 más por turno. En 57 de los 60 mundos, al menos el 99 % de los genomas mide 32 o menos. Un relleno inerte hasta 33 se hunde en los 12 mundos que probé; hasta 32, no en general. Desde 27 instrucciones caben 5 más, justo lo que ocupa el reflejo corto.

Lo que sigue se lee con ese límite: no se había quitado el precio, solo una parte. La observación sobre la longitud tampoco vale, porque el mismo escalón frena los dos grupos. El 028 no está afectado: sus programas no pasan de 26 instrucciones. El 030 repite esto sin el escalón.

## Conclusión

**Predicción cumplida: no hay indicios de que baste con quitar el precio de la longitud para que aparezca el reflejo.** Que algo compense no significa que se encuentre. Con 60 mundos no se descarta un efecto pequeño.

**Observación posterior, que matiza el 026:** los genomas evolucionados miden casi lo mismo con y sin el precio, y mucho más que las 15 instrucciones del fundador. Con el precio normal, la evolución sí alarga los programas cuando le conviene. El precio hace perder a los reflejos que escribí, pero no puede ser toda la explicación de que la evolución no tenga ninguno.
