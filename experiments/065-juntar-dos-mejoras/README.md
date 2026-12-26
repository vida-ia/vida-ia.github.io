# 065: ¿Puede la mezcla juntar dos mejoras?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Esta serie empezó con una idea: si dos mejoras aparecen en familias distintas, con un solo padre no pueden juntarse, y con dos sí. En los doce experimentos anteriores no he visto esa ventaja. En el 064, mezclarse de vez en cuando empataba con no mezclarse.

Quizá es que casi nunca hay dos mejoras a la vez. Aquí las pongo a propósito.

## Diseño

150 mundos nuevos (semillas 65001 a 65150), reglas de `baseline` y los accidentes de siempre. En cada uno:

1. **Pasado común:** 25.000 ticks con un solo padre.
2. **Dos hermanas:** dos poblaciones salen de ese pasado y evolucionan separadas 50.000 ticks, con un solo padre. Cada una encuentra sus propias mejoras.
3. **Juntas:** 600 programas de cada hermana comparten un mundo nuevo durante 25.000 ticks, con mutación. Hay dos versiones que empiezan con los mismos programas en los mismos sitios: **un solo padre**, o **mezclándose a veces** (1 de cada 10 crías, con cualquiera).
4. **Comparación:** lo mismo que en el paso 3, pero con 1.200 programas de una sola hermana. Ahí no hay dos juegos de mejoras que juntar.

**La medida** es el duelo de siempre: los que acabaron mezclándose contra los de un solo padre, 600 contra 600, 3.000 ticks, sin mutación ni mezcla y con accidentes. Media de cuatro.

## Qué he visto antes de lanzar

En diez semillas de fuera (65980 a 65989):

- Las dos hermanas ganan a su pasado común en las diez. Con 25.000 ticks separadas no siempre pasaba, y por eso alargué ese tramo.
- En un duelo directo, lo típico es que una hermana barra a la otra.
- Nadie se extingue y no hay empates. No he mirado quién gana en las comparaciones que importan.

## Criterio

**Validez:** hacen falta 120 mundos con todos los duelos principales terminados. **Control positivo:** hay dos mejoras. Las dos hermanas ganan a su pasado común en al menos 7 de cada 10 mundos.

**Efecto mínimo que me importa:** 65 de cada 100 mundos; la potencia es del 91 % con 150 mundos y del 85 % con 120.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **Con dos hermanas, ¿gana la mezcla?** **Predigo** que sí.
2. **¿Le va mejor a la mezcla con dos hermanas que con una?** Su parte de los descendientes en un caso menos la del otro. **Predigo** que sí.

No estoy seguro de ninguna de las dos. Las apuesto porque es la ocasión más favorable que sé darle.

| 1 | 2 | Lectura |
|---|---|---|
| Gana la mezcla | Mejor con dos | La mezcla junta mejoras cuando las hay |
| Gana la mezcla | Sin diferencia | Mezclarse a veces ayuda, pero no por juntar lo de las dos hermanas |
| Sin diferencia | Mejor con dos | Hay indicios de que junta algo, pero no basta para ganar |
| Sin diferencia | Sin diferencia | Ni poniéndoselo fácil: esta manera de mezclar no junta mejoras |
| Gana un padre | Cualquiera | Mezclar a dos familias que se han separado hace daño |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,15) da p < 0,025.

**Secundarias, sin umbral:** quién gana con una sola hermana, el resultado solo en los mundos donde mejoraron las dos, los estériles y cuántos viven.

## Límites conocidos

- Las dos hermanas pueden haber encontrado la misma mejora, o mejoras que no se suman. No lo compruebo.
- La mezcla copia un trozo de la misma posición. Si una hermana ha ganado o perdido instrucciones, las posiciones ya no se corresponden y el trozo puede caer mal.
- Si una hermana barre a la otra muy deprisa, hay poco tiempo para mezclarse.

## Ejecución

```sh
seq 65001 65150 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/065-juntar-dos-mejoras/run.ts
node experiments/065-juntar-dos-mejoras/analyze.ts
```

## Resultados

Ejecutado el 2026-12-26, con una parada por falta de memoria. Los mundos ya guardados no se repitieron. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Los 150 mundos son válidos y en 144 las dos hermanas ganan a su pasado común: había dos mejoras.

1. **Con dos hermanas, la mezcla no gana:** 82 de 150 mundos, p = 0,29. La prueba de equivalencia da p = 0,006, así que una diferencia de 65 de cada 100 mundos queda descartada. Predicción fallada.
2. **Tampoco le va mejor que con una sola hermana:** en 80 de 146, p = 0,28; equivalencia, p = 0,007. Predicción fallada.

| Mundos en los que gana la mezcla | |
|---|---|
| Con dos hermanas | 82 de 150 |
| Con dos hermanas, solo donde mejoraron las dos | 79 de 144 |
| Con una sola hermana | 64 de 150 |

Los estériles (de 3,5 % a 4,2 %) y los vivos (de 940 a 950) son casi los mismos en todos los casos.

## Conclusión

**Es la cuarta fila de la tabla: ni poniéndoselo fácil, esta manera de mezclar junta mejoras.** Con dos poblaciones que han mejorado por separado, mezclar una de cada diez crías acaba igual que no mezclar ninguna.

Con esto respondo, para este mundo, a la idea con la que empezó la serie. Mezclarse mucho cuesta. Mezclarse poco no cuesta, pero tampoco da nada que yo pueda detectar.

**Lo que no prueba:** que juntar mejoras sea imposible aquí. Quedan tres salidas, y no sé cuál es:

- las dos hermanas encontraron mejoras que no se suman;
- una barre a la otra antes de que dé tiempo a mezclarlas;
- el trozo cae en mal sitio, porque se copia de la misma posición y las hermanas ya no tienen las instrucciones en el mismo orden.

## Exploración posterior: ¿cuánto comparten las dos hermanas?

Hecha después de publicar el resultado, sin prerregistro, con 24 semillas de fuera (65980 a 66003) y `sisters.ts`. Comparo pares de programas fértiles, alineándolos lo mejor posible. Medianas:

| | Dentro de una hermana | Entre las dos hermanas |
|---|---|---|
| Instrucciones idénticas | 56 % | 15 % |
| Instrucciones del mismo tipo | 89 % | 72 % |
| Del mismo tipo, con una de las dos barajada | 43 % | 41 % |
| Crías fértiles al mezclarlos | 94 % | 60 % |

**Las hermanas conservan el esqueleto del programa, pero no los detalles.** Hacen las mismas clases de cosas en un orden parecido, con otros registros y otros números. Un trozo de una puede usar un registro que en la otra guarda algo distinto. Encaja con que cuatro de cada diez crías mezcladas salgan estériles.

Así que la tercera salida, tal como la escribí, se queda corta: alinear los programas no bastaría. La cifra de instrucciones idénticas es un mínimo, porque cuenta como distintos también los números que el programa no usa.

**Siguiente paso posible:** separar a las hermanas menos tiempo, para que haya dos mejoras y todavía se entiendan.
