# 110: ¿Cuánta presión de los parásitos hace falta?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Desde el 102 arrastro un límite: elegí parásitos muy agresivos, porque con otros más flojos mezclarse perdía. El 109 vio que basta con mezclarse una de cada diez veces, que cuesta menos. ¿Cuánta presión necesita esa dosis para compensar?

## Antecedentes

- El 102, donde busqué la configuración, y el 109, de donde sale la dosis.
- No he buscado trabajos nuevos.

## Diseño

300 mundos nuevos (semillas 110001 a 110300), adaptados durante 65.000 ticks. Dos mitades empiezan con programas idénticos y comparten un mundo lleno durante 10.000 ticks, con mutación. Una mezcla una de cada diez crías, con un vivo de su mitad; la otra, nunca.

Cada partida se juega con parásitos de tres fuerzas, dos veces cada una. Todos evolucionan como en el 102, y solo cambian estas dos cosas:

| | Probabilidad de morir en cada tick | Parásitos que salen de cada víctima |
|---|---|---|
| **Flojos** | 0,02 | 3 |
| **Intermedios** | 0,005 | 3 |
| **Agresivos,** los del 102 | 0,005 | 20 |

Una partida en la que mueren todos no cuenta.

## Qué he visto antes de lanzar

30 mundos de ensayo (110901 a 110930), que no se usan:

| | Gana la que se mezcla | Pierde | Muertes por parásito |
|---|---|---|---|
| Flojos | 3 | 25 | 15.086 |
| Intermedios | 13 | 14 | 147.775 |
| Agresivos | 26 | 3 | 638.823 |

A quien se mezcla le va mejor con los intermedios que con los flojos en 18 mundos y peor en 10.

En un ensayo previo con los mismos mundos, sin parásitos ganó en 3 y perdió en 26, casi igual que con los flojos. Y mezclándose siempre, con los flojos perdió en los 30.

## Criterio

**Validez:** hacen falta 240 mundos con resultado en los tres casos. **Control positivo:** se repite el 109. Con los agresivos, la que se mezcla gana en más de la mitad de los mundos, con p < 0,05.

Dos pruebas principales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Más presión ayuda a quien se mezcla?** Mundos en que le va mejor con los intermedios que con los flojos. **Predigo** que la mayoría (binomial bilateral).
2. **¿Compensa con los intermedios?** Mundos en que gana la que se mezcla. **Predigo** que no hay diferencia grande con no mezclarse nunca: prueba de equivalencia, margen de 0,15.

**Potencia:** la primera, con 270 mundos en que haya diferencia, 96 % si la proporción real es de 62 de cada 100, algo menos que en el ensayo. La segunda, con 250 mundos decididos, 99 % si no hay diferencia y 83 % si la proporción real es de 44 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sin diferencia grande | El punto en que la mezcla deja de perder está cerca de los intermedios |
| Sí | Gana la mezcla | Compensa con bastante menos presión que la del 102 |
| Sí | Pierde la mezcla | La presión ayuda, pero hace falta más que la de los intermedios |
| No se ve | Cualquiera | No puedo decir que la presión importe entre los flojos y los intermedios |

Para la 2, si la equivalencia no sale, miro la binomial. Si tampoco sale, quedará sin decidir. Si salen las dos, hay una diferencia y no es grande.

**Secundarias, sin umbral:** quién gana con los flojos, los agresivos contra los intermedios, partidas vacías y muertes en cada mitad.

## Límites conocidos

- Tres fuerzas no son una curva. Entre ellas cambian dos cosas, cuánto viven y cuántos salen.
- Solo una dosis de mezcla.
- "Flojo" y "agresivo" son relativos a este mundo. No sé a qué corresponden en la naturaleza.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 110001 110300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/110-cuanta-presion/run.ts
node experiments/110-cuanta-presion/analyze.ts
```

## Resultados

Ejecutado la mañana del 2026-12-30 en GitHub Actions, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Cuentan 298 mundos; pedía 240. **Control positivo:** se repite el 109. Con los agresivos, la que se mezcla gana en 211 de 252 mundos, p = 9e-29.

1. **¿Más presión ayuda a quien se mezcla? Sí.** Le va mejor con los intermedios que con los flojos en 197 de 274 mundos, p = 3e-13. Predicción cumplida.
2. **¿Compensa con los intermedios? Empata.** Gana la que se mezcla en 132 de 270 mundos. La equivalencia sale, p = 2e-6. Predicción cumplida.

| | Gana la que se mezcla | Muertes por parásito |
|---|---|---|
| Flojos | 53 de 261 | 173.765 |
| Intermedios | 132 de 270 | 1.449.601 |
| Agresivos | 211 de 252 | 7.083.673 |

**Secundaria:** le va mejor con los agresivos que con los intermedios en 217 de 252 mundos.

## Conclusión

**Cuanto más aprietan los parásitos, más compensa mezclarse,** y con los intermedios la balanza está en equilibrio. Por debajo, tener un solo padre gana; por encima, gana mezclarse de vez en cuando.

**Pone número al límite del 102.** La ventaja no es una rareza de una configuración, pero necesita bastante presión: los intermedios matan ocho veces más que los flojos, y los agresivos, cinco veces más que los intermedios.

**Lo que no prueba:**

- Dónde está el punto exacto, ni si depende de cuántos mueren o de cuánto viven los parásitos.
- Que mezclarse siempre tenga el mismo punto. Solo he probado una de cada diez.

**Siguiente paso posible:** dejar la mezcla y mirar qué hacen los parásitos con los programas: si los vuelven más largos o mejores.
