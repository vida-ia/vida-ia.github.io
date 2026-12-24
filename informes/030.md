# 030: ¿Encuentra la evolución el reflejo si la longitud es gratis de verdad?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

El 029 quería quitar el precio de la longitud y dejó un escalón: a partir de 33 instrucciones el metabolismo sube 1 por turno. Aquí se quita también (`upkeepStep: 256`). ¿Crecen los genomas? ¿Aparece el reflejo?

## Cómo se descubrió

El 030 iba a ser otro: injertar el reflejo en poblaciones evolucionadas del 029 y ver si se extendía. En el piloto (29001 a 29012), casi todas las copias injertadas desaparecían, huyeran o no. Añadiendo solo instrucciones inertes al genoma más común, hasta 32 aguanta casi siempre y con 33 se hunde en los 12 mundos.

## Diseño

Como el 029, con una sola diferencia, el escalón: 60 mundos nuevos (30001 a 30060), mutaciones normales, robo, fundador `armed`, 100.000 ticks, reproducirse a 25 para todos.

**Comparación:** los 60 mundos del 029.

**Medidas:** longitud mediana de los genomas de cada mundo, y el ensayo de reacción del 023 sin cambios (100 genomas, 40 semillas; reacciona si se ahorra ≥ 0,2 turnos).

## Criterio

**Validez:** robo acumulado ≥ 2 % en al menos 40 de los 60 mundos.

Dos pruebas principales, Fisher bilateral, umbral p < 0,025 cada una:

1. **Mundos con longitud mediana > 32,** frente a 0 de 60 en el 029. **Predigo** que habrá más: el escalón frenaba el crecimiento.
2. **Poblaciones que reaccionan,** frente a 2 de 60. **Predigo** que no habrá diferencia: hay sitio, pero siguen haciendo falta al menos 5 instrucciones coordinadas.

| 1 | 2 | Conclusión |
|---|---|---|
| Sí | Sí | El escalón impedía crecer y también defenderse |
| Sí | No | El escalón frenaba el crecimiento; no hay indicios de que quitarlo baste para el reflejo |
| No | Cualquiera | El escalón no era lo que limitaba la longitud de las poblaciones |

Para la segunda harían falta al menos 11 mundos de 60: un efecto pequeño no se vería.

**Revisión obligatoria:** el programa más común de cada población que reaccione.

**Descriptivo:** cuántas poblaciones dejan su casilla tan pronto (menos de 1,2 turnos sin mordisco) que no podrían llegar al umbral de reacción aunque quisieran.

## Límites conocidos

- Los del 023 y el 029: no se detectan reacciones que exijan ver a alguien, y otras conductas también cuentan.
- Pensar sigue sin ser gratis: hay 16 instrucciones por turno, y un bucle más largo puede perder turnos.
- Genomas más largos reciben más mutaciones por copia.

## Ejecución

```sh
seq 30001 30060 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/030-sin-escalon/run.ts
node experiments/030-sin-escalon/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

**Validez:** se cumple. 55 de 60 mundos con robo acumulado ≥ 2 %.

| | Sin escalón (030) | Con escalón (029) | p |
|---|---|---|---|
| Longitud mediana > 32 (principal 1) | 35 de 60 | 0 de 60 | 5e-14 |
| Reaccionan (principal 2) | 0 de 60 | 2 de 60 | 0,50 |
| Longitud mediana | 36,5 | 27 | |
| Sin margen para llegar al umbral | 0 de 60 | 1 de 60 | |

La población que más se acerca se ahorra 0,18 turnos; la mediana es 0. No hay ninguna que revisar.

## Conclusión

**Se cumplen las dos predicciones.** El escalón de las 32 instrucciones frenaba el crecimiento de los genomas. Quitarlo no basta para que aparezca el reflejo en 100.000 ticks: sitio hay, y no lo ocupan con eso.

Un efecto pequeño no se descarta. Tampoco se sabe si el reflejo, puesto en estas poblaciones, les serviría: el 028 lo demostró con el fundador, no con genomas evolucionados.

**Añadido tras el 032:** otras 80 poblaciones con estas mismas reglas dieron 6 que reaccionan. Juntas son 6 de 140, y las que se han leído responden a un umbral de energía, no al mordisco. Injertado en ellas, el reflejo no compensa.
