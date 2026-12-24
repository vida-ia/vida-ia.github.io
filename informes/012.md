# 012: ¿Robar exige dos piezas a la vez?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

Robar compensa en todos los mundos donde se establece (011), pero pocos mundos llegan a hacerlo. En el 006, los cuatro ladrones combinaban ver al vecino y atacar. ¿Es atacar a ciegas perjudicial y atacar viendo ventajoso? Eso obligaría a reunir dos piezas antes de ganar nada, y explicaría la rareza.

## Diseño

Los 40 primeros mundos ×1 del 010 que nunca fueron ladrones, por orden de semilla. Duelo en su sitio, como en el 011: población final restaurada, 1.000 ticks de asentamiento, mitad al azar modificada, 10.000 ticks con la mutación normal.

La mitad modificada recibe un injerto de cuatro instrucciones (`experiments/graft.ts`), en una posición al azar para cada organismo y con registros libres si los hay:

| Injerto | Instrucciones | Qué hace |
|---|---|---|
| `inert` | `RAND`, `SENSE_ORG`, `JZ`, `NOP` | Mira en una dirección al azar y no hace nada |
| `blind` | `RAND`, `NOP`, `NOP`, `ATTACK` | Ataca en una dirección al azar, haya alguien o no |
| `guided` | `RAND`, `SENSE_ORG`, `JZ`, `ATTACK` | Ataca solo si ve a alguien |

Cuatro semillas (1 a 4) por mundo e injerto. En cada semilla, los tres injertos afectan a los mismos organismos y en las mismas posiciones, así que el daño de la inserción es igual en los tres.

## Medida y criterio

Cuota final media de los injertados en cada mundo. Dos contrastes principales, binomial bilateral sobre los 40 mundos, umbral p < 0,025:

1. `guided` contra `inert`. **Predigo** que gana `guided`.
2. `blind` contra `inert`. **Predigo** que gana `inert`.

| `guided` | `blind` | Conclusión |
|---|---|---|
| Ayuda | Perjudica | Apoya que hacen falta las dos piezas |
| Ayuda | Ayuda | Basta con atacar. La rareza necesita otra explicación |
| No ayuda | Cualquiera | Esos mundos no están listos para robar, ni siquiera con el módulo completo |
| Otro caso | | No concluyente |

"Ayuda" y "perjudica" exigen significación en ese sentido.

**Descriptivo:** en cuántos mundos `guided` supera el 50 %, es decir, gana también a los no modificados.

## Límites conocidos

- El módulo es un diseño mío. Los ladrones reales pueden ver y atacar de otra manera.
- `blind` ataca siempre que se ejecuta y gasta el turno. Mide el coste de atacar sin mirar, no el de cualquier ataque suelto.
- Se empieza con la mitad de la población. No mide la suerte de un mutante solitario.

## Ejecución

No hay piloto: solo se han probado los injertos en los tests.

```sh
node experiments/012-dos-piezas/run.ts --list |
  xargs -P 4 -L 1 node --max-old-space-size=256 experiments/012-dos-piezas/run.ts
node experiments/012-dos-piezas/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

| Contraste | Mundos en que llega más lejos que `inert` | p |
|---|---|---|
| `guided` | 32 de 39 | 0,00007 |
| `blind` | 3 de 39 | 4 × 10⁻⁸ |

En el mundo 11015 los tres injertos se extinguen y no cuenta.

**Descriptivo.** Todos parten del 50 %. La cuota final mediana es del 3,6 % con `inert`, del 3,0 % con `blind` y del 6,6 % con `guided`. Solo en 2 de 40 mundos `guided` supera el 50 % (11029, por poco, y 11042).

## Conclusión

**Se cumplen las dos predicciones: atacar viendo ayuda y atacar a ciegas perjudica.** Según el criterio, apoya que hacen falta las dos piezas.

El matiz es grande. El injerto completo mejora al inerte, pero en 38 de 40 mundos pierde contra los no modificados. Insertar cuatro instrucciones al azar daña el programa mucho más de lo que aporta robar. Hay por tanto dos obstáculos, y aquí solo se puso a prueba el primero:

1. Reunir vista y ataque.
2. Encajarlos en un programa que ya funciona sin romperlo.

Coincide con el 005 A: un ataque suelto perjudica también medido en su sitio.

**Lo que no demuestra:** que esto sea la causa de que surjan pocos ladrones. El 013 lo prueba interviniendo en la evolución.
