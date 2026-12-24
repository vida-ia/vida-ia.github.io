# 016: ¿Se defienden las víctimas? Réplica

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 015, las poblaciones que evolucionaron entre ladrones resistieron más en 28 de 40 parejas, pero falló el control de validez. ¿Se confirma con semillas nuevas y un control mejor?

## Diseño

Igual que el 015, con tres cambios:

1. **Semillas nuevas y más parejas:** 60 (16001 a 16060). Los datos del 015 no entran. Si la proporción real fuera la del 015 (70 %), la potencia sería de alrededor del 85 %.
2. **La presión se mide durante toda la evolución,** no solo al final: robo acumulado en los 100.000 ticks.
3. **Segundo linaje de ladrones,** el de 2017 a los 500.000 ticks (004), además del de 2030.

Recordatorio del método: cada pareja parte del fundador `armed` y evoluciona con robo (`baseline`) o sin él (`bite = 1`). A las poblaciones finales se les quita el ataque y se enfrentan por separado a los ladrones: 2.000 ticks de asentamiento, 10 % de ladrones y 1.000 ticks más. **Resistencia** = residentes que quedan con ladrones armados entre los que quedan con los mismos ladrones desarmados, media de 6 semillas.

## Medida y criterio

**Validez:** en al menos 40 de los 60 mundos con robo, el robo acumulado es ≥ 5 % de la energía ganada. Si no, el resultado no es interpretable.

**Principal:** en cuántas parejas resiste más, frente a los ladrones de 2030, la población que evolucionó con robo. Se cuentan las 60, haya tenido presión cada mundo o no. Binomial bilateral, umbral p < 0,05. **Predigo** que la mayoría.

| Resultado | Conclusión |
|---|---|
| Mayoría, p < 0,05 | Las víctimas desarrollan defensas |
| Minoría, p < 0,05 | Refutada: convivir con ladrones las hace más vulnerables |
| Sin diferencia significativa | No concluyente |

**Secundaria:** lo mismo con los ladrones de 2017. Si la principal se cumple y esta no va en el mismo sentido, la defensa se considerará específica de un tipo de ladrón.

**Descriptivo:** resistencia mediana por grupo, y cuántos mundos con presión acumulada acaban por debajo del 5 % en la última ventana.

## Límites conocidos

- Quitar el ataque deja `NOP` donde había `ATTACK`. La división entre las dos condiciones lo compensa solo en parte.
- Se mide si resisten, no cómo lo hacen.
- Los residentes se resiembran; no es su población original.

## Piloto

Se midió el robo en 12 mundos del 015, que no entran en la prueba: 9 superan el 5 % acumulado. En varios, el robo pasa del 10 % y luego casi desaparece, justo lo que el control del 015 descartaba. No se midió ninguna resistencia nueva.

## Ejecución

```sh
seq 16001 16060 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/016-replica-defensas/run.ts
node experiments/016-replica-defensas/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

- **Validez:** se cumple justo en el límite, 40 de 60 mundos con robo acumulado ≥ 5 %.
- **Principal, ladrones de 2030:** la población que evolucionó con robo resiste más en 40 de 60 parejas, p = 0,013. Resistencia mediana de 0,65 frente a 0,52.
- **Secundaria, ladrones de 2017:** 28 de 60, p = 0,70. Medianas de 0,96 en los dos grupos.
- **Robo que decae:** 6 de los 40 mundos con presión acaban por debajo del 5 %. Contando los 60, son 24.

## Conclusión

**Predicción cumplida: evolucionar entre ladrones hace más resistentes a las poblaciones frente a los de 2030.** El efecto es moderado, no una inmunidad.

**No se ha demostrado una defensa general.** Con 2017 no hay diferencia, y según el criterio la defensa se considera específica de un tipo de ladrón. Pero esa prueba dice poco: en 1.000 ticks, los de 2017 casi no reducen a nadie, así que apenas había daño que resistir. Fue una mala elección de segundo linaje, y no lo comprobé en el piloto.

**Observaciones posteriores, no prerregistradas:**

- La diferencia está sobre todo en los desastres. Conservan menos del 20 % de los residentes 7 poblaciones que evolucionaron con robo y 21 que lo hicieron sin él.
- Más presión no significa más resistencia. La ventaja aparece en 25 de los 40 mundos con presión y en 15 de los 20 con poca. Puede que donde surgió una buena defensa el robo no llegara a prosperar, o que baste con poca presión. Estos datos no lo distinguen.

**Límite:** se sabe que resisten más, no cómo lo hacen.

### Corrección posterior: el resultado es más débil de lo que dice la conclusión

Al preparar el 017 apareció un defecto de la medida. Quitar el ataque deja a algunas poblaciones casi sin capacidad de crecer: en la pareja 16029, la población con pasado de robo tiene 96 residentes tanto con ladrones armados como desarmados. Su resistencia sale 0,96, pero no resiste nada: está estancada. Con ladrones desarmados quedan por debajo de 800 residentes, sobre unos 1.200 normales, 11 poblaciones con pasado de robo y 5 sin él, así que el defecto favorece a la predicción.

| Análisis de comprobación, posterior a los datos | Parejas en que resiste más la que tuvo robo | p |
|---|---|---|
| El prerregistrado | 40 de 60 | 0,013 |
| Solo parejas con al menos 800 residentes de control en ambas | 29 de 45 | 0,073 |
| Residentes que quedan, sin dividir | 36 de 60 | 0,16 |

El sentido se mantiene, pero **no debe leerse como una defensa demostrada**. En el 015 ocurre algo parecido: 23 de 34 y p = 0,058 con el mismo filtro. El 017 lo repite con el filtro fijado de antemano.
