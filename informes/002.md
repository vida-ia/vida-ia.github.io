# 002: ¿Robar da ventaja?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el experimento 001, tres mundos (2011, 2030 y 2038) acabaron con más del 5 % de energía robada y con mayoría de portadores de `ATTACK`. ¿El robo les ayuda, o se extendió por deriva o arrastrado por otras mutaciones?

Se eligieron por su nivel de robo, ya conocido. Lo que se mide aquí no se ha mirado.

## Diseño

De cada mundo se toman 50 organismos al azar y se crea una copia **desarmada** de cada genoma, cambiando todo `ATTACK` por `NOP`. Los 50 originales compiten contra sus 50 copias durante 10.000 ticks con `baseline` y sin mutación.

- 40 competiciones por mundo, con semillas 1 a 40. En cada una se eligen otros 50 organismos.
- En las semillas pares los originales van como grupo B, para anular cualquier efecto del lado.
- **Control neutral:** las mismas 40 semillas con originales contra originales.

## Medida y criterio

Victorias de los originales (más de la mitad de la población final), con prueba binomial bilateral. Los empates se excluyen. Umbral por mundo: p < 0,0167 (0,05 entre 3), que exige al menos 28 victorias de 40.

| Resultado en un mundo | Conclusión |
|---|---|
| p < 0,0167 y ganan los originales | Atacar da ventaja en ese mundo |
| p < 0,0167 y ganan los desarmados | Atacar es un lastre en ese mundo |
| p ≥ 0,0167 | No concluyente |

**Predigo** que atacar da ventaja en al menos 2 de los 3. Si no ocurre, la predicción falla.

Si el control da p < 0,0167 en algún mundo, hay un sesgo que investigar antes de concluir nada.

## Límites conocidos

- `NOP` también ahorra el coste de atacar (3) y no termina el turno. Se mide el efecto neto de llevar `ATTACK`, no el robo aislado.
- Se mide con mitad y mitad de cada tipo. La ventaja podría depender de la proporción.

## Ejecución

`node experiments/002-ventaja-del-robo/run.ts` lanza seis procesos (tres mundos, prueba y control) y escribe `results.json`. Necesita `runs/001`.

## Resultados

Ejecutado el 2026-12-21. Datos en `results.json`.

| Mundo | Originales contra desarmados | Cuota mediana | Control neutral |
|---|---|---|---|
| 2011 | 40 de 40 | 95 % | 17 de 39 (p = 0,52) |
| 2030 | 40 de 40 | 100 % | 17 de 40 (p = 0,43) |
| 2038 | 40 de 40 | 91 % | 18 de 40 (p = 0,64) |

En los tres, p < 10⁻¹¹. **Predicción apoyada:** llevar `ATTACK` da ventaja en los tres mundos, y el control no muestra sesgo.

## Seguimiento: ¿es por el robo?

Escrito después de ver lo anterior y antes de ejecutar esto.

Cambiar `ATTACK` por `NOP` altera también el ritmo del programa, porque atacar termina el turno. Los desarmados podrían perder por estar rotos y no por dejar de robar.

**Prueba:** la misma competición, con las mismas 40 semillas, pero con `bite = 1`. Un ataque destruye 1 de energía y el atacante gana 0, así que atacar cuesta lo mismo, termina el turno igual y no da nada.

**Predigo** que los originales dejan de ganar: si la ventaja venía del robo, atacar pasa a ser un gasto.

| Resultado en un mundo (umbral p < 0,0167) | Conclusión |
|---|---|
| Los originales ya no ganan de forma significativa | La ventaja venía del robo |
| Los originales siguen ganando | Al menos parte de la ventaja no viene de robar: desarmar rompe el programa |

Se ejecuta con `node experiments/002-ventaja-del-robo/run.ts toothless` y escribe `results-toothless.json`.

### Resultados del seguimiento

Datos en `results-toothless.json`.

| Mundo | Victorias de los originales con robo | Sin botín (`bite = 1`) |
|---|---|---|
| 2011 | 40 de 40 | 0 de 40 |
| 2030 | 40 de 40 | 2 de 40 |
| 2038 | 40 de 40 | 0 de 40 |

**Predicción apoyada, y con más fuerza de la prevista:** sin botín, los originales no solo dejan de ganar, sino que pierden de forma significativa (p < 10⁻⁸). Los desarmados funcionan bien; atacar es un gasto que solo compensa si se roba.

## Conclusión

En estos tres mundos el robo es una adaptación: apareció por mutación y da una ventaja grande a quien lo practica.

**Límites:**

- `bite = 1` anula a la vez lo que gana el atacante y casi todo el daño a la víctima. No se sabe cuánto aporta cada parte.
- Son tres mundos elegidos por tener mucho robo. No dice nada de los otros 117.
- Solo se probó con mitad y mitad de cada tipo.
