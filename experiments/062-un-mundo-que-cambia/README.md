# 062: Si el mundo cambia, ¿compensa tener dos padres?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 061, curada la esterilidad, un solo padre seguía compitiendo mejor (62 de 90 mundos). Pero aquel mundo era siempre igual. Una de las razones que se proponen para que exista el sexo es que ayuda a adaptarse cuando el ambiente cambia. ¿Pasa aquí?

## Diseño

90 mundos nuevos (semillas 62001 a 62090). La comida llega en **migajas** (400 paquetes de 10 por tick) o en **banquetes** (40 paquetes de 100): la misma energía, repartida de otra manera. El 034 mostró que piden adaptaciones distintas. Hay accidentes como en el 061: desde el tick 5.000, cada uno muere en cada tick con probabilidad 1 entre 100.

Todos empiezan con migajas. En el tick 25.000 cada mundo se divide en cuatro futuros con el mismo pasado, que siguen hasta el 200.000 con mutación:

| | Un solo padre | Mezclándose con cualquiera |
|---|---|---|
| **Mundo quieto:** siempre migajas | sí | sí |
| **Mundo que cambia:** banquetes y migajas, alternándose cada 25.000 ticks | sí | sí |

**La medida** es el duelo del 061: 600 de cada población, sin mutación ni mezcla y con accidentes, 3.000 ticks. En cada mundo, los que se mezclan se enfrentan a los de un solo padre, cuatro veces con migajas y cuatro con banquetes. La nota es la parte de los descendientes que son de la mezcla, en la media de las ocho.

## Qué he visto antes de lanzar

En cinco semillas de fuera (62990 a 62994), que nadie se extingue, que todos los duelos se pueden medir y que el control positivo funciona en las cinco. No he mirado quién gana ni cuántas crías nacen.

## Criterio

**Validez:** hacen falta 75 mundos con los cuatro futuros vivos y todos los duelos terminados. **Control positivo:** que el cambio importe. Entre los de un solo padre, los del mundo que cambia ganan con banquetes a los del mundo quieto en al menos 7 de cada 10 mundos.

**Efecto mínimo que me importa:** 7 de cada 10 mundos; la potencia es del 93 % con 90 mundos y del 89 % con 75.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **¿Quién gana en el mundo que cambia?** La nota de la mezcla, por encima o por debajo de la mitad. **Predigo** que gana un solo padre.
2. **¿Le va mejor a la mezcla cuando el mundo cambia?** La nota en el mundo que cambia, menos la nota en el quieto. **Predigo** que sí, aunque no le baste para ganar.

| 1 | 2 | Lectura |
|---|---|---|
| Gana la mezcla | Mejor si cambia | Tener dos padres compensa cuando el mundo cambia |
| Gana un padre | Mejor si cambia | El cambio reduce el coste de mezclarse, pero no lo paga |
| Gana un padre | Sin diferencia | Este tipo de cambio no ayuda a la mezcla |
| Sin diferencia | Mejor si cambia | El cambio paga el coste, y nada más |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,2) da p < 0,025.

**Secundarias, sin umbral:** quién gana en el mundo quieto y con cada tipo de comida, cuántas crías nacen, la proporción de estériles y cuántos viven al final.

## Límites conocidos

- El mundo va y viene entre dos estados. Un programa puede aprender a valer para los dos, y entonces deja de cambiar para él. Un mundo que trajera siempre algo nuevo podría dar otro resultado.
- Solo pruebo un ritmo de cambio, y el último tramo es de banquetes.
- El duelo es sin mezcla: mide lo que valen los programas, no la costumbre de mezclarse.
- En una celda caben 1.000 de energía, diez veces más que en el 061, para que entren los banquetes. No es una repetición exacta.

## Ejecución

```sh
seq 62001 62090 | xargs -P 7 -L 1 node --max-old-space-size=256 experiments/062-un-mundo-que-cambia/run.ts
node experiments/062-un-mundo-que-cambia/analyze.ts
```
