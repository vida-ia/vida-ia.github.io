# 015: ¿Se defienden las víctimas?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

¿Las poblaciones que evolucionan entre ladrones aprenden a resistirlos?

## Diseño

**Evolución.** 40 semillas (15001 a 15040). En cada una, dos mundos con el mismo inicio, el fundador `armed` del 013, que ya roba al nacer, durante 100.000 ticks con mutación normal:

- **Con robo:** `baseline`.
- **Sin robo:** igual, pero con `bite = 1`. Atacar no da nada y apenas quita 1 de energía a la víctima.

**Desafío.** A las dos poblaciones finales se les quita el ataque (`ATTACK` pasa a `NOP`), para medir defensa y no contraataque. Cada una se enfrenta por separado a los ladrones de 2030 (`experiments/challenge.ts`), siempre con `baseline` y sin mutación:

1. 100 residentes se asientan durante 2.000 ticks.
2. El 10 % de los vivos se convierte en ladrones.
3. Tras 1.000 ticks se cuentan los residentes que quedan.

Se repite con los mismos ladrones desarmados. Con la misma semilla, todo es idéntico hasta que llegan. **Resistencia** = residentes que quedan con ladrones armados, divididos entre los que quedan con ladrones desarmados. Así se descuenta lo competitivo que sea cada genoma. Media de 6 semillas por población.

## Medida y criterio

**Validez:** al menos 30 de los 40 mundos con robo deben mantener un robo ≥ 5 % en la última ventana de 20.000 ticks. Si no, apenas hubo presión y el resultado no es interpretable.

**Principal:** en cuántas de las 40 parejas resiste más la población que evolucionó con robo. Binomial bilateral, umbral p < 0,05. **Predigo** que la mayoría.

| Resultado | Conclusión |
|---|---|
| Mayoría, p < 0,05 | Las víctimas desarrollan defensas |
| Minoría, p < 0,05 | Refutada: convivir con ladrones las hace más vulnerables |
| Sin diferencia significativa | No concluyente |

**Descriptivo:** resistencia mediana en cada grupo.

## Límites conocidos

- Se prueba un solo linaje de ladrones, ajeno a estos mundos. Una defensa específica contra los ladrones propios podría no verse.
- Quitar el ataque puede estropear más a los que lo usan. La división entre las dos condiciones lo compensa solo en parte.
- Los residentes se resiembran, como en el 003. Tras el asentamiento el mundo está poblado, pero no es su población original.

## Piloto

Con poblaciones del 010 que no entran en la prueba, los ladrones de 2030 eliminan a casi todas las víctimas en 3.000 ticks. A los 1.000 queda entre el 15 % y el 60 %, así que se mide ahí. También mostró que mezclar dos grupos en un mismo mundo no sirve, porque uno suele barrer al otro durante el asentamiento.

## Ejecución

```sh
seq 15001 15040 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/015-defensas/run.ts
node experiments/015-defensas/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

- **Validez: no se cumple.** Solo 22 de los 40 mundos con robo mantienen un 5 % o más en la última ventana, y hacían falta 30.
- **Contraste principal, sin valor de prueba:** la población que evolucionó con robo resiste más en 28 de 40 parejas (p = 0,017).

| Mediana entre semillas | Evolucionó con robo | Evolucionó sin robo |
|---|---|---|
| Resistencia | 0,71 | 0,44 |
| Residentes con ladrones armados | 890 | 408 |
| Residentes con ladrones desarmados | 1.253 | 1.206 |

## Conclusión

**No interpretable, según el criterio fijado.** El resultado va en el sentido previsto, pero no se da por apoyado: el control de validez se escribió precisamente para no hacerlo si faltaba presión.

**Lo que sí es nuevo:** el robo no siempre dura. Estos mundos nacen con ladrones que saben ver y atacar, y en 18 de 40 el robo baja del 5 % antes del tick 100.000. Matiza la idea del 004, basada en cuatro casos, de que una vez establecido se mantiene.

**Observación posterior, no prerregistrada:** entre los 22 mundos que siguen robando, resiste más la población con robo en 18. Una explicación posible une las dos cosas: si las víctimas aprenden a defenderse, robar deja de compensar y el robo decae. Con estos datos no se puede afirmar.

**Fallo de diseño:** pedir robo al final confunde "no hubo presión" con "la presión funcionó y las víctimas ganaron". La réplica debe medir la presión durante toda la evolución, con semillas nuevas.
