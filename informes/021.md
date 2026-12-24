# 021: ¿Basta con apartarse después del primer mordisco?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 020, apartarse sale a cuenta si se reconoce a los ladrones, pero ese reconocimiento lo ponía el experimento. Un genoma no percibe quién es ladrón. Sí puede notar que ha perdido energía de golpe. ¿Compensa apartarse solo después de ser atacado, cuando el primer daño ya está hecho?

## Diseño

Como el 020: la mitad de los residentes se aparta y la otra no; 2.000 ticks de asentamiento, 10 % de ladrones armados de 2030 y 2.000 ticks más, 3 semillas y el mismo mundo hasta que llegan los ladrones.

| Condición | Cuándo se apartan | Precio |
|---|---|---|
| `off` | Nunca | |
| `thief5` | Con un ladrón al lado | 5 |
| `bite5` | Si les han atacado en el último tick y siguen teniendo a alguien al lado | 5 |
| `bite15` | Igual que `bite5` | 15 |

**Poblaciones:** las que evolucionaron entre ladrones en el 017 (17001 a 17080, lado `theft`), sin ataque. Nunca se han probado con empujones. **Evaluables:** al menos 800 residentes de media con ladrones desarmados en los datos del 017, y ninguna prueba con 0.

**Medida:** la del 020. Proporción de los que se apartan entre los residentes finales, sumando semillas. Una población sin residentes en alguna de las condiciones comparadas no cuenta en ese contraste.

## Criterio

**Validez:** al menos 45 poblaciones con datos en el contraste principal.

**Principal,** binomial bilateral por poblaciones, p < 0,05: la proporción es mayor en `bite5` que en `off`. **Predigo** que en la mayoría.

| Resultado | Conclusión |
|---|---|
| Mayoría, p < 0,05 | Una señal que los genomas pueden percibir basta para que la defensa compense |
| Minoría, p < 0,05 | Reaccionar tarde sale peor que no reaccionar |
| Sin diferencia significativa | No concluyente |

**Secundarias:**

- `thief5` da más proporción que `bite5` en la mayoría: anticiparse es mejor que reaccionar.
- `bite15` da más proporción que `off` en la mayoría.

## Límites conocidos

- La señal es exacta. Un genoma tendría que deducirla de su energía, y gastar instrucciones y memoria en ello.
- El primer tick tras la llegada de los ladrones pasa sin alarma, por cómo está programada.
- Que compense no significa que la mutación llegue a encontrarlo.

## Piloto

Con 14 poblaciones del 017 ya usadas en el 019 y 2 semillas, 13 evaluables: `bite5` superó a `off` en 12 de 12 con datos.

## Ejecución

```sh
seq 17001 17080 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/021-tras-el-mordisco/run.ts
node experiments/021-tras-el-mordisco/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22, en 5 minutos. Datos en `results.json`.

**Validez:** se cumple. 70 poblaciones evaluables, 67 con residentes en `off`.

| Contraste | A favor | p | Proporción mediana |
|---|---|---|---|
| `bite5` frente a `off` (principal) | 65 de 67 | 3e-17 | 0,78 y 0,50 |
| `thief5` frente a `bite5` | 54 de 70 | 6e-6 | 0,85 y 0,81 |
| `bite15` frente a `off` | 63 de 66 | 1e-15 | 0,66 y 0,50 |
| `thief5` frente a `off` | 63 de 67 | 1e-14 | 0,84 y 0,50 |

## Conclusión

**Predicción cumplida: apartarse después del primer mordisco basta para que la defensa compense,** incluso pagando 15 en vez de 5. Las dos secundarias también se cumplen: anticiparse es mejor que reaccionar, aunque la diferencia es pequeña.

La información necesaria no es quién es ladrón, sino haber sido atacado, y eso deja rastro en la propia energía.

**Límite principal:** la señal sigue siendo exacta y externa. Falta ver si un programa genético puede hacerlo pagando con sus propios turnos.
