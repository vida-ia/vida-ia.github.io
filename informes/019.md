# 019: ¿Le sale a cuenta apartarse a quien lo hace?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 018, apartarse de quien está al lado protege casi del todo. Si es tan eficaz, ¿por qué no lo vemos aparecer por evolución? Para que la selección lo favorezca tiene que beneficiar al individuo que lo hace, frente a vecinos que no lo hacen, y pagando su precio.

## Diseño

Poblaciones que evolucionaron sin robo en el 017 (17061 a 17140, no usadas en el 018), sin ataque. En cada mundo, los descendientes de la mitad de los fundadores se apartan y los de la otra mitad no. Las dos mitades salen de la misma población. 2.000 ticks de asentamiento, 10 % de ladrones de 2030 y 2.000 ticks más. Apartarse es la condición `avoid` del 018, desde que llegan los ladrones.

Seis condiciones, con las mismas 3 semillas y el mismo mundo hasta que llegan los ladrones:

- **Ladrones:** armados o desarmados.
- **Apartarse:** `off` (nadie se aparta), `free` (gratis) o `paid` (5 de energía cada vez; quien no puede pagarlo se queda).

**Por qué 5:** entran 4.000 de energía por tick y viven unos 1.200, así que un turno perdido son unos 3,3 de comida, más 1 por moverse. Se redondea hacia arriba.

**Población evaluable:** la que ya lo era en el 017 por su lado (al menos 800 residentes de control y ninguna extinción).

**Medida:** proporción de los que se apartan entre los residentes finales, sumando las 3 semillas. Su **ventaja** es esa proporción menos la de `off`. Si en una condición no queda ningún residente, esa población no cuenta en ese contraste.

## Criterio

**Validez:** al menos 40 poblaciones con datos en cada contraste principal.

**Principales,** binomial bilateral por poblaciones, umbral p < 0,025 cada una:

1. Con ladrones armados, `paid` tiene ventaja positiva. **Predigo** que en la mayoría.
2. Con ladrones desarmados, `paid` tiene ventaja negativa. **Predigo** que en la mayoría.

| Resultado | Conclusión |
|---|---|
| Se cumplen las dos | Compensa solo mientras hay ladrones; al escasear, la selección va en contra |
| Solo la 2 | Es demasiado caro incluso con ladrones |
| Solo la 1 | El precio no explica que no aparezca |
| Ninguna | No concluyente |

**Secundarias:**

- `free` con ladrones armados tiene ventaja positiva. Predigo que sí.
- La ventaja de `paid` con ladrones armados es menor en las poblaciones que ya resistían más en el 017. Predigo Spearman < 0.

## Límites conocidos

- El precio es una estimación, y se cobra energía en vez de un turno.
- Se apartan de cualquiera, no solo de los ladrones. Los genomas tampoco pueden distinguirlos.
- Con ladrones armados quedan pocos residentes en algunas poblaciones, y la proporción es ruidosa.
- Mide si la selección lo favorecería, no si la mutación lo encuentra.

## Piloto

Con 8 poblaciones viejas del 016 y 2 semillas: con precio 5, los que se apartan casi desaparecen en las 8 con ladrones desarmados. Con ladrones armados ganan en unas 5, y pierden con claridad en las dos que ya resistían bien. Con precio 15 pierden casi siempre. Antes se descartó otro diseño, con programas escritos a mano: no sobrevivían frente a los evolucionados.

## Ejecución

```sh
seq 17061 17140 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/019-precio-de-apartarse/run.ts
node experiments/019-precio-de-apartarse/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22, en 8 minutos. Datos en `results.json`.

**Validez:** se cumple. 69 poblaciones evaluables; con ladrones armados, 65 tienen residentes al final en las dos condiciones comparadas.

| Condición | Ventaja positiva | p | Proporción mediana de los que se apartan (`off`: 0,51 y 0,52) |
|---|---|---|---|
| Armados, `paid` (principal 1) | 22 de 64, un empate | 0,017 | 0,33 |
| Desarmados, `paid` (principal 2) | 0 de 69 | 3e-21 | 0,01 |
| Armados, `free` | 62 de 65 | 2e-15 | 0,95 |
| Desarmados, `free` | 63 de 69 | 5e-13 | 0,78 |

**Ventaja de `paid` con ladrones según la resistencia que ya tenía la población:** Spearman = −0,67. Es positiva en 10 de 15 con resistencia menor de 0,2, en 12 de 25 entre 0,2 y 0,6, y en 0 de 25 por encima de 0,6.

## Conclusión

**La predicción 1 falla en sentido contrario y la 2 se cumple. Según la tabla: a ese precio, apartarse de todos es demasiado caro incluso con ladrones.** Solo parece compensar en las poblaciones más indefensas. El piloto, con 5 de 8, me hizo esperar más.

Las dos secundarias se cumplen: gratis sale a cuenta, y compensa menos cuanto más resistía ya la población.

**Observaciones posteriores, no prerregistradas:**

- Con ladrones y pagando, quedan más residentes en total que si nadie se aparta (mediana de 493 frente a 157, sumando semillas), aunque los que pagan pierden peso dentro del grupo. Podría ser un beneficio que también aprovechan los que no pagan. No se ha comprobado.
- Gratis, apartarse ayuda también sin ladrones activos. Puede que lleve a celdas con más comida.

**Límite:** el resultado depende del precio elegido, que es una estimación.
