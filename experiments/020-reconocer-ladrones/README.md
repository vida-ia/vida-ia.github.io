# 020: ¿Compensa apartarse si se reconoce a los ladrones?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 019, apartarse de cualquiera pagando 5 de energía no compensaba ni con ladrones. ¿El problema es el precio de cada esquive o que casi todos se gastan en vecinos inofensivos?

## Diseño

Como el 019: en cada mundo, la mitad de los residentes se aparta y la otra no; 2.000 ticks de asentamiento, 10 % de ladrones armados de 2030 y 2.000 ticks más, 3 semillas. Con la misma semilla, el mundo es idéntico hasta que llegan los ladrones.

| Condición | De quién se apartan | Precio de cada esquive |
|---|---|---|
| `off` | De nadie | |
| `all5` | De cualquiera | 5 |
| `thief5` | Solo si hay un ladrón al lado | 5 |
| `all1`, `all2`, `all3` | De cualquiera | 1, 2 y 3 |

**Poblaciones:** las que evolucionaron sin robo en el 015 (15001 a 15040) y en el 016 (16001 a 16060), menos las 13 del 016 usadas en los pilotos del 018 y el 019 (16001, 16002, 16003, 16004, 16009, 16013, 16014, 16020, 16026, 16032, 16041, 16044 y 16054). Son 87. Ninguna se ha probado con empujones. **Evaluables:** al menos 800 residentes de media con ladrones de 2030 desarmados, en los datos ya guardados, y ninguna prueba con 0.

**Medida:** la del 019. Proporción de los que se apartan entre los residentes finales, sumando semillas; **ventaja** = esa proporción menos la de `off`. Una población sin residentes en alguna de las condiciones comparadas no cuenta en ese contraste.

## Criterio

**Validez:** al menos 50 poblaciones con datos en cada contraste principal.

**Principales,** binomial bilateral por poblaciones, umbral p < 0,025 cada una:

1. `thief5` tiene ventaja positiva. **Predigo** que en la mayoría.
2. La proporción de los que se apartan es mayor en `thief5` que en `all5`. **Predigo** que en la mayoría.

| Resultado | Conclusión |
|---|---|
| Se cumplen las dos | El obstáculo es no distinguir a los ladrones: con el mismo precio, reconocerlos hace rentable la defensa |
| Solo la 2 | Reconocer ayuda, pero no basta |
| Falla la 2 | El obstáculo es el precio, no las falsas alarmas |

**Secundarias:**

- Réplica del 019: `all5` tiene ventaja negativa en la mayoría.
- `all1` tiene ventaja positiva en la mayoría.

**Descriptivo:** en cuántas poblaciones compensa cada precio, para situar el umbral.

## Límites conocidos

- El reconocimiento es perfecto y externo. Los genomas solo perciben la energía del vecino, no si es ladrón.
- Los ladrones no pueden disimular ni adaptarse.
- `thief5` paga menos veces que `all5`. Es justo lo que se compara, pero no separa pagar menos de moverse menos.

## Piloto

Con 14 poblaciones del 017 ya usadas en el 019, 10 evaluables, y 2 semillas: `thief5` tuvo más proporción que `off` y que `all5` en casi todas. `all1` tuvo ventaja en 8 de 9 y `all3` en 4 de 9.

## Ejecución

```sh
node experiments/020-reconocer-ladrones/run.ts --list | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/020-reconocer-ladrones/run.ts
node experiments/020-reconocer-ladrones/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22, en 10 minutos. Datos en `results.json`.

**Validez:** se cumple. 80 poblaciones evaluables; 76 con residentes en `off`.

| Contraste | A favor | p | Proporción mediana |
|---|---|---|---|
| `thief5` frente a `off` (principal 1) | 72 de 73 | 2e-20 | 0,87 y 0,52 |
| `thief5` frente a `all5` (principal 2) | 74 de 77 | 1e-18 | 0,89 y 0,51 |
| `all5` frente a `off` | 33 de 72 | 0,56 | 0,47 y 0,52 |
| `all3` frente a `off` | 44 de 75 | 0,17 | 0,68 y 0,52 |
| `all2` frente a `off` | 57 de 75 | 7e-6 | 0,80 y 0,52 |
| `all1` frente a `off` | 66 de 76 | 3e-11 | 0,88 y 0,52 |

Los empates no se cuentan.

## Conclusión

**Las dos predicciones se cumplen: con el mismo precio, reconocer a los ladrones hace rentable la defensa.** Las falsas alarmas se comen el beneficio de apartarse de cualquiera.

- **La réplica del 019 no sale:** allí `all5` perdía de forma significativa (22 de 64) y aquí no hay diferencia (33 de 72). Lo que se sostiene es que no compensa, no que perjudique.
- `all1` compensa, como predije. El umbral de precio al apartarse de cualquiera está hacia 3 de energía.

**Límite principal:** el reconocimiento es perfecto y lo pone el experimento. Un genoma no tiene cómo saber quién es ladrón antes de que ataque.
