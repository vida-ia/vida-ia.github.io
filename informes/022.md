# 022: ¿Puede un genoma defenderse con un reflejo?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 021, apartarse después de un mordisco sale a cuenta, pero la señal y el movimiento los ponía el experimento. ¿Compensa cuando lo hace el propio programa, gastando sus instrucciones, su memoria y sus turnos?

## Diseño

Dos fundadores escritos a mano (`REFLEX` en `founders.ts`). Los dos comen, atacan a quien ven, vagan y se reproducen. Los dos recuerdan su energía y, si ha bajado más de 20 desde la última vez, gastan un turno en un movimiento extra:

- `skittish` se mueve a una celda vecina al azar.
- `frozen` se "mueve" a su propia celda. Paga lo mismo, pero se queda.

Se diferencian en un solo byte. En cada mundo nacen 50 de cada uno, mezclados, y conviven 10.000 ticks. Medida: proporción de descendientes de `skittish` entre los vivos.

| Condición | Mordisco | Mutaciones |
|---|---|---|
| `theft` | 30, el normal | No |
| `harmless` | 1: atacar apenas quita nada y el reflejo no se dispara | No |
| `theftMutating` | 30 | Sí |
| `harmlessMutating` | 1 | Sí |

60 semillas nuevas (22001 a 22060), las mismas en las cuatro condiciones.

## Criterio

**Validez:** en `harmless`, la proporción mediana está entre 0,4 y 0,6. Si no, los dos programas difieren en algo más que la defensa.

**Principales,** binomial bilateral por semillas, umbral p < 0,025 cada una:

1. En `theft`, `skittish` supera el 50 %. **Predigo** que en la mayoría.
2. La proporción de `skittish` es mayor en `theft` que en `harmless`. **Predigo** que en la mayoría.

| Resultado | Conclusión |
|---|---|
| Se cumplen las dos | Un genoma puede defenderse, y le sale a cuenta |
| Falla la 1 | Hacerlo con sus propios turnos cuesta más de lo que protege |
| Solo falla la 2 | La ventaja no se debe al robo |

**Secundaria:** con mutaciones, predigo que `skittish` también supera el 50 % en `harmlessMutating`. Sería una ventaja ajena a la defensa, y la razón de que las principales no lleven mutaciones.

## Límites conocidos

- Todos roban: son víctimas y ladrones a la vez. No es el caso de una víctima pacífica.
- Programas escritos a mano, poco eficientes frente a los evolucionados.
- Muestra que la defensa funciona cuando ya existe, no que la evolución llegue a construirla. Aquí ocupa 11 instrucciones coordinadas.

## Piloto

Con las semillas 1 a 16: en `theft`, `skittish` supera el 50 % en 16 de 16; en `harmless`, en 5 de 16. Con mutaciones lo supera en 15 de 16 con robo y en 15 de 16 sin él. Ese primer piloto, con mutaciones, habría llevado a una conclusión falsa sin la condición sin robo.

## Ejecución

```sh
seq 22001 22060 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/022-reflejo/run.ts
node experiments/022-reflejo/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22, en 4 minutos. Datos en `results.json`.

**Validez:** se cumple. En `harmless`, la mediana de `skittish` es 0,54.

| Condición | `skittish` supera el 50 % | p | Proporción mediana |
|---|---|---|---|
| `theft` (principal 1) | 60 de 60 | 2e-18 | 0,97 |
| `harmless` | 37 de 60 | 0,09 | 0,54 |
| `theftMutating` | 58 de 60 | 3e-15 | 0,999 |
| `harmlessMutating` | 50 de 60 | 2e-7 | 0,999 |

**Principal 2,** más proporción en `theft` que en `harmless`: 60 de 60, p = 2e-18.

## Conclusión

**Las dos predicciones se cumplen: un genoma puede defenderse con un reflejo, y le sale a cuenta** pagándolo con sus propios turnos e instrucciones.

La secundaria también se cumple: con mutaciones, `skittish` gana aunque no haya robo. No se ha estudiado por qué. Puede que el movimiento extra sea un punto de partida más útil para las mutaciones.

**Límite principal:** el programa lo escribí yo. Falta saber si la evolución llega a algo parecido.

### Corrección posterior: no demuestra que el reflejo salga a cuenta

`frozen` paga lo mismo que `skittish` sin protegerse. Que `skittish` le gane demuestra que huir es mejor que quedarse quieto **cuando los dos ya cargan con el mecanismo**. No dice si compensa tenerlo. En el piloto del 026, `skittish` pierde claramente contra `armed`, el ladrón corriente sin reflejo, en 6 de 6 mundos con robo. La frase "le sale a cuenta" de la conclusión, y su fila en la tabla de criterios, no se sostienen. El 026 lo comprueba.
