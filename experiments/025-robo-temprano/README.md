# 025: ¿Cae antes el robo con el reflejo?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 024, el robo final era parecido con y sin reflejo, pero al mirar los datos parecía caer antes con él. Es una observación posterior: aquí se comprueba con semillas nuevas.

## Diseño

Las condiciones `skittish` y `frozen` del 024, sin cambios: mundos con mutaciones, todos los fundadores iguales, a un byte de diferencia. 80 semillas nuevas (25001 a 25080) y 30.000 ticks.

**Medida:** parte de la energía ganada que viene de robar, acumulada en los 30.000 ticks. Es una sola cifra por mundo; no se eligen ventanas.

Si la proporción real fuera la del 024 (alrededor del 67 %), la potencia sería de alrededor del 85 %.

## Criterio

**Validez:** la mediana del robo acumulado en `frozen` es ≥ 2 %.

**Principal:** en cuántas semillas hay menos robo acumulado en `skittish`. Binomial bilateral, p < 0,05. **Predigo** que en la mayoría.

| Resultado | Conclusión |
|---|---|
| Mayoría, p < 0,05 | El reflejo reduce el robo mientras dura |
| Minoría, p < 0,05 | Refutada |
| Sin diferencia significativa | No concluyente, y no se persigue más |

**Descriptivo:** robo mediano en cada ventana de 5.000 ticks.

## Límites conocidos

- La diferencia puede deberse solo a los primeros miles de ticks, antes de que las mutaciones cambien los programas.
- `frozen` puede encontrar el reflejo con una mutación.

Sin piloto: el método es el del 024.

## Ejecución

```sh
seq 25001 25080 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/025-robo-temprano/run.ts
node experiments/025-robo-temprano/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22, en 9 minutos. Datos en `results.json`.

- **Validez:** se cumple. Robo acumulado mediano en `frozen`: 4,1 %.
- **Principal:** menos robo acumulado en `skittish` en 64 de 80 semillas, p = 6e-8. Mediana de 2,0 % frente a 4,1 %.

Robo mediano por ventanas de 5.000 ticks:

| Fundador | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| `skittish` | 5,6 % | 2,5 % | 1,1 % | 0,6 % | 0,4 % | 0,4 % |
| `frozen` | 6,6 % | 4,2 % | 3,5 % | 3,0 % | 3,1 % | 2,7 % |

## Conclusión

**Predicción cumplida: nacer con el reflejo reduce a la mitad el robo de los primeros 30.000 ticks.** Un solo byte, que beneficia a cada individuo, cambia el mundo entero.

La diferencia no se queda en los primeros miles de ticks: en la última ventana sigue siendo grande. Eso no contradice al 024, que miraba más tarde, entre los ticks 30.000 y 50.000, cuando el robo ya se había apagado también en muchos mundos de control. **Reduce el robo antes; no se ha demostrado que cambie el final.**

### Corrección posterior

La conclusión dice que el byte "beneficia a cada individuo". Solo es cierto frente a `frozen`; frente a un ladrón corriente, el reflejo completo pierde (ver la corrección del 022 y el experimento 026). La comparación de robo entre `skittish` y `frozen` no cambia.
