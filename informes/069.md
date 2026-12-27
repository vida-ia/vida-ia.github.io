# 069: ¿Siguen siendo dos si comparten mundo y genes?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 068, dos hermanas con comidas distintas se separaban más. Pero vivían en mundos distintos y no se mezclaban. ¿Qué pasa si comparten un mundo con las dos comidas y las crías toman trozos de cualquiera? ¿Se conservan las dos especialistas o la mezcla las deshace?

## Antecedentes

Es una pregunta vieja: el intercambio de genes tiende a borrar la adaptación a cada sitio, y la selección a mantenerla. [Bank, Bürger y Hermisson (2012)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3389979) calculan cuánto intercambio aguanta una barrera genética en su modelo. Solo he leído el resumen. Aquí no espero descubrir el principio, sino ver si se cumple con programas.

## Diseño

150 mundos nuevos (semillas 69001 a 69150), con `cellCap` 1.000, accidentes de siempre y las comidas del 068:

1. **Pasado común:** 25.000 ticks con migajas.
2. **Separadas:** dos hermanas viven 40.000 ticks en mundos distintos, una con migajas y otra con banquetes, con un solo padre.
3. **Juntas:** 600 de cada una pasan a un mundo con migajas en una mitad y banquetes en la otra, cada una en la suya, 25.000 ticks. Entre las mitades hay la barrera del 040: solo sale adelante 1 de cada 100 pasos o nacimientos al otro lado.

El paso 3 tiene cuatro versiones que empiezan igual:

- **Sin mezcla:** un solo padre.
- **Siempre, con los de su mitad:** toda cría toma un trozo de alguien vivo de la misma mitad.
- **A veces, con cualquiera:** 1 de cada 10 crías, con alguien vivo de todo el mundo.
- **Siempre, con cualquiera:** todas las crías.

Con cualquiera, los genes cruzan aunque los cuerpos casi no lo hagan. La segunda versión separa las dos cosas que hace la mezcla: estropear programas, que ya se vio en el 063, y llevar genes de un lado a otro.

**La medida** es la ventaja en casa. Enfrento a los de una mitad con los de la otra, 600 contra 600, 3.000 ticks, sin mutación ni mezcla: su parte con migajas menos su parte con banquetes. Vale 1 si son dos especialistas perfectas y cerca de 0 si no hay especialistas. Media de dos duelos por comida.

## Qué he visto antes de lanzar

En doce semillas de fuera (69981 a 69992):

- **Primero probé sin barrera.** Quedaban dos familias en 1 de 12 mundos aunque no se mezclaran, así que no había nada que la mezcla pudiera deshacer. Por eso puse la barrera.
- **Con barrera** he mirado también las comparaciones principales. La ventaja en casa es mayor sin mezcla que mezclándose siempre con cualquiera en 11 de 12, y mayor mezclándose solo con su mitad que con cualquiera en 9 de 12.
- Sin mezcla contra mezclarse a veces: 6 de 12.

La versión "con los de su mitad" la añadí después de ver las otras tres.

## Criterio

**Validez:** hacen falta 120 mundos con todos los duelos terminados. **Control positivo:** llegan siendo especialistas. Antes de juntarse, la ventaja en casa es positiva en al menos 7 de cada 10 mundos sin empate.

**Efecto mínimo que me importa:** 65 de cada 100 mundos; la potencia es del 91 % con 150 mundos y del 85 % con 120.

Dos pruebas principales sobre la ventaja en casa, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **¿Es mayor sin mezcla que mezclándose siempre con cualquiera?** **Predigo** que sí.
2. **¿Es mayor mezclándose solo con los de su mitad que con cualquiera?** **Predigo** que sí.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Compartir genes deshace a las especialistas, y no solo porque mezclarse estropee programas |
| Sí | Sin diferencia | Mezclarse las deshace, venga de donde venga el trozo |
| Sin diferencia | Cualquiera | La especialización aguanta la mezcla |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,15) da p < 0,025.

**Secundarias, sin umbral:** las demás comparaciones entre versiones, en cuántos mundos la ventaja es de al menos 0,3 (el corte de esta serie desde el 035), y si quedan las dos líneas de madres.

## Límites conocidos

- Sin mezcla, "dos" puede venir de una familia que ocupa todo y vuelve a especializarse. La línea de madres ayuda a distinguirlo, pero con mezcla solo dice quién fue la madre, no de quién son los genes.
- Mezclarse "con cualquiera" es más de lo que haría un ser vivo: elige pareja a cualquier distancia.
- La barrera la pongo yo. Sin ella, el ensayo dice que casi nunca siguen siendo dos.
- 25.000 ticks pueden ser pocos para ver el final.

## Ejecución

```sh
seq 69001 69150 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/069-dos-en-un-mundo/run.ts
node experiments/069-dos-en-un-mundo/analyze.ts
```

## Resultados

Ejecutado el 2026-12-27, sin paradas. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Los 150 mundos son válidos, y las hermanas llegan siendo especialistas en 126 de 127 sin empate.

1. **La ventaja en casa es mayor sin mezcla que mezclándose siempre con cualquiera:** en 116 de 140 mundos, p = 1e-15. Predicción cumplida.
2. **Y mayor mezclándose solo con los de su mitad que con cualquiera:** en 109 de 142, p = 1e-10. Predicción cumplida.

| | Sin mezcla | Siempre, con los de su mitad | A veces, con cualquiera | Siempre, con cualquiera |
|---|---|---|---|---|
| Ventaja en casa (mediana) | 0,84 | 0,67 | 0,74 | 0,08 |
| Mundos con ventaja de al menos 0,3 | 103 | 94 | 97 | 42 |
| Quedan las dos líneas de madres, cada una en su mitad | 60 | 69 | 51 | 13 |
| Una sola línea ocupa casi todo | 88 | 76 | 93 | 131 |

**Secundarias, sin umbral:**

- Sin mezcla contra mezclarse solo con los de su mitad: 70 de 128, y la prueba de equivalencia da p = 0,010.
- Sin mezcla contra mezclarse a veces con cualquiera: 78 de 132 (p = 0,045, equivalencia p = 0,09). No queda claro.
- Mezclarse a veces contra siempre, con cualquiera: 109 de 143 a favor de a veces.

**Exploración posterior, no prevista:** miré solo los mundos donde una línea de madres ocupa casi todo. Esa línea vuelve a tener dos especialistas (ventaja de al menos 0,3) en 44 de 88 sin mezcla, en 41 de 76 mezclándose con los de su mitad y en 26 de 131 mezclándose siempre con cualquiera.

## Conclusión

**Si toda cría toma genes de cualquiera, las dos especialistas suelen deshacerse, aunque los cuerpos apenas crucen.** Solo siguen siendo dos en 42 de 150 mundos, frente a 103 sin mezcla. Mezclarse igual de a menudo, pero solo con los de la propia mitad, no lo hace. El daño viene de llevar genes de un lado a otro, no solo de que mezclarse estropee programas.

La exploración sugiere que ocurre de dos maneras: una familia ocupa todo más a menudo y, cuando eso pasa, le cuesta más volver a dividirse en dos especialistas. Habría que comprobarlo en mundos nuevos.

Es lo que espera la teoría sobre intercambio de genes y adaptación local. Aquí se cumple con programas.

**Lo que no prueba:**

- Que mezclarse a veces sea inofensivo. Los datos no lo deciden.
- Que las especialistas aguanten sin ayuda. La barrera entre las mitades la puse yo, y aun sin mezcla una sola línea ocupa casi todo en 88 de 150 mundos.

**Siguiente paso posible:** dejar que la pareja se elija por parecido, para ver si evitar a los distintos basta para seguir siendo dos.
