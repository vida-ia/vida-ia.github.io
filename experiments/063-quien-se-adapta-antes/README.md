# 063: ¿Se adapta más despacio quien tiene dos padres?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 062 la mezcla perdía con la comida del momento, y con la otra no se veía diferencia. Lo vi después de tener los datos. Si es real, una explicación es que quien se mezcla se adapta más despacio. Aquí repito lo primero en mundos nuevos y mido lo segundo.

## Diseño

150 mundos nuevos (semillas 63001 a 63150), con los accidentes y las dos comidas del 062. Todos empiezan con migajas y un solo padre. En el tick 25.000 cada mundo se divide en dos futuros con el mismo pasado: **un solo padre** o **mezclándose con cualquiera**. En el 100.000, la comida pasa a banquetes para siempre. La mezcla lleva entonces 75.000 ticks practicándose, así que no se mide lo que cuesta empezar.

Dos medidas, siempre con banquetes, con accidentes y sin mutación ni mezcla, en duelos de 600 contra 600 durante 3.000 ticks:

- **Encuentro:** 25.000 ticks después del cambio, los que se mezclan contra los de un solo padre. Media de cuatro duelos.
- **Tiempo en adaptarse:** cada 500 ticks tras el cambio, cada población se enfrenta a **sí misma en el momento del cambio** (media de dos duelos). El tiempo es la primera vez que consigue el 90 % de los descendientes dos veces seguidas. Quien no lo logra en 50.000 ticks cuenta como 50.000.

## Qué he visto antes de lanzar

En ocho semillas de fuera (63980 a 63987):

- Con un solo padre, el tiempo en adaptarse va de 1.000 a 14.000 ticks.
- Nadie se extingue y no hay empates en ninguna de las dos medidas.
- Un primer diseño, con duelos poco y mucho después del cambio, daba empates en casi todos los mundos. Lo descarté.

No he mirado quién gana ni cuánto tarda la mezcla.

## Criterio

**Validez:** hacen falta 120 mundos con los dos futuros vivos y los duelos terminados. **Control positivo:** la medida ve la adaptación; con un solo padre, al menos 7 de cada 10 poblaciones se superan a sí mismas dentro del plazo.

**Efecto mínimo que me importa:** 65 de cada 100 mundos; la potencia es del 91 % con 150 mundos y del 85 % con 120.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **Encuentro.** **Predigo** que gana un solo padre.
2. **Tiempo en adaptarse.** **Predigo** que la mezcla tarda más.

| 1 | 2 | Lectura |
|---|---|---|
| Gana un padre | La mezcla tarda más | Se repite la pista del 062, y la lentitud puede explicarla |
| Gana un padre | Sin diferencia | La mezcla pierde, pero no por adaptarse más despacio |
| Gana un padre | La mezcla tarda menos | Mejora antes y aun así pierde: hay otro coste |
| Sin diferencia | Cualquiera | La pista del 062 no se repite |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,15) da p < 0,025.

**Secundarias, sin umbral:** quién gana con banquetes justo antes del cambio, la mediana del tiempo, la proporción de estériles y cuántos viven.

## Límites conocidos

- Superarse a uno mismo es más fácil cuanto peor se empieza. Por eso cuento también quién gana antes del cambio.
- El tiempo mide el primer salto. En el ensayo, con un solo padre, seguían mejorando mucho después.
- Que la mezcla tarde más no demostraría que pierde por eso: son dos medidas del mismo mundo, no causa y efecto.
- Un solo cambio, y en un solo sentido: de migajas a banquetes.

## Ejecución

```sh
seq 63001 63150 | xargs -P 7 -L 1 node --max-old-space-size=256 experiments/063-quien-se-adapta-antes/run.ts
node experiments/063-quien-se-adapta-antes/analyze.ts
```

## Resultados

Ejecutado el 2026-12-25 y el 26, con dos paradas: una por falta de memoria y otra porque el equipo se quedó sin batería. Los mundos ya guardados no se repitieron. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Los 150 mundos son válidos, nadie se extinguió y, con un solo padre, 142 de 150 poblaciones se superan a sí mismas dentro del plazo.

1. **Encuentro:** la mezcla gana en 34 de 149 mundos, p = 2 × 10⁻¹¹. Predicción cumplida.
2. **Tiempo en adaptarse:** la mezcla tarda más en 95 de 146 mundos, p = 0,0003. La mediana es de 10.000 ticks, frente a 4.000 con un solo padre. Predicción cumplida.

| | Un solo padre | Mezclándose |
|---|---|---|
| Se superan a sí mismas en 50.000 ticks | 142 de 150 | 116 de 150 |
| Tiempo mediano | 4.000 | 10.000 |
| Estériles, 25.000 ticks después (mediana) | 4,5 % | 10 % |
| Vivos (mediana) | 870 | 867 |

Justo antes del cambio, la mezcla ya perdía con banquetes: gana en 56 de 150, p = 0,002 sin umbral fijado. En el 062 esa diferencia no se veía.

## Conclusión

**Es la primera fila de la tabla: se repite la pista del 062, y la lentitud puede explicarla.** Cuando la comida cambia, las poblaciones que se mezclan tardan más en mejorar. Empezar peor debería ponérselo más fácil, porque se miden contra sí mismas, y aun así tardan más.

**La lentitud no lo explica todo.** Visto después: entre los mundos en los que la mezcla fue más lenta gana en 18 de 95, y entre los que fue más rápida, en 15 de 51. Pierde en los dos casos. Parte de la desventaja ya estaba antes del cambio.

**Lo que no prueba:** por qué es más lenta. Mi sospecha es que, cuando aparece un programa mejor, sus crías se llevan un trozo de alguien que todavía no ha mejorado, y la mejora se deshace antes de extenderse. Aquí todas las crías se mezclan, siempre.

**Siguiente paso posible:** mezclarse solo de vez en cuando. Si la mejora se deshace por mezclar en cada nacimiento, con una de cada diez crías mezcladas casi todas las mejoras pasarían enteras.
