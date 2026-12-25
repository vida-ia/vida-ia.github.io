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

## Resultados

Ejecutado el 2026-12-25, en 80 minutos. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Hay 88 mundos válidos: en uno se extinguió la mezcla del mundo que cambia y en otro algún duelo acabó vacío. El cambio importa: con banquetes, los de un solo padre del mundo que cambia ganan a los del quieto en 79 de 88.

1. **En el mundo que cambia gana un solo padre:** la mezcla gana en 16 de 55 mundos, p = 0,003. Los otros 33 son empates exactos y quedan fuera, como estaba escrito. Predicción cumplida.
2. **A la mezcla no le va mejor porque el mundo cambie:** su nota es más alta que en el mundo quieto en 41 de 83, p = 1. La prueba de equivalencia da p = 0,0002, así que una diferencia de 7 de cada 10 mundos queda descartada. Predicción fallada.

| Mundos en los que gana la mezcla | Mundo quieto | Mundo que cambia |
|---|---|---|
| Media de las dos comidas | 32 de 85 | 16 de 55 |
| Solo con migajas | 24 de 88 | 47 de 86 |
| Solo con banquetes | 39 de 87 | 21 de 87 |

| Al final (mediana) | Quieto, un padre | Quieto, mezcla | Cambia, un padre | Cambia, mezcla |
|---|---|---|---|---|
| Estériles | 4,5 % | 7,8 % | 3,5 % | 8,3 % |
| Vivos | 948 | 936 | 848 | 859 |

Mezclándose nacen 0,90 veces las crías de un solo padre en el mundo quieto y 0,87 en el que cambia.

## Visto después de tener los datos

No estaba previsto, así que son pistas y no conclusiones.

- **De dónde salen los empates.** En los 33, una población se lo lleva todo con una comida y la otra con la otra: la media da justo la mitad. En 26 de los 33, la mezcla gana con migajas y pierde con banquetes.
- **La mezcla pierde con la comida del momento.** En el mundo quieto, siempre de migajas, pierde con migajas. En el que cambia, que acaba en banquetes, pierde con banquetes. Con la otra comida no se ve diferencia en ninguno de los dos.

Eso encaja con que mezclarse haga adaptarse más despacio, o peor, a lo que toca en cada momento: lo contrario de lo que se suele proponer.

## Conclusión

**Es la tercera fila de la tabla: este tipo de cambio no ayuda a la mezcla.** No veo que tener dos padres salga más a cuenta en un mundo que cambia que en uno quieto.

**Lo que no prueba:** que no ayude ningún cambio. Este va y viene entre dos comidas, a un solo ritmo. Tampoco dice nada de otras formas de mezclar: aquí se copia un trozo de la misma posición del otro programa, sin comprobar que allí haga lo mismo.

**Siguiente paso posible:** medir la velocidad. Cambiar la comida una sola vez y enfrentar a las dos poblaciones poco después y mucho después. Si la mezcla se adapta más despacio, perderá más al principio que al final.
