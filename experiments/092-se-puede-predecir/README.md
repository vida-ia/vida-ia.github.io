# 092: ¿Se puede predecir qué mejoras se deshacen?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

La mezcla deshace unas mejoras y otras no, y hasta ahora no sé cuáles. Una idea sencilla: es una carrera. Si la mejora se extiende deprisa, pronto casi todas las parejas la llevan también, y mezclarse deja de romperla. ¿Basta con medir cuánto corre **sin mezcla** para acertar cuáles se deshacen **con mezcla**?

## Antecedentes

- Los experimentos 086, 087 y 091.
- Que una combinación de genes favorable se extienda solo si su ventaja supera a lo que la rompe la recombinación es una idea conocida en genética de poblaciones. No he buscado trabajos nuevos.

## Diseño

200 mundos nuevos (semillas 92001 a 92200), con la preparación y los cuatro casos del 091: un solo padre, y mezcla de una de cada diez crías, de la mitad y de todas. Una mejora está **deshecha** si la población que deja la mezcla se queda con el 25 % de los descendientes o menos contra la que deja un solo padre.

**La velocidad** se mide aparte, en otros tres mundos sin mezcla con sus propias semillas. Suelto 60 copias entre 1.140 antiguos y sigo hasta que sus descendientes son la mitad, o 3.000 ticks. La velocidad es cuánto cambia el logaritmo de la razón entre los suyos y los demás, dividido por los ticks.

## Qué he visto antes de lanzar

He buscado la regla en los mundos del 091, cuyo resultado ya conocía, así que esos números no prueban nada. Sirven 163:

| Velocidad, por quintos | Mundos | Deshecha, todas | La mitad | Una de cada diez |
|---|---|---|---|---|
| Más lenta | 33 | 22 | 20 | 7 |
| | 33 | 26 | 25 | 5 |
| | 33 | 22 | 13 | 1 |
| | 33 | 14 | 4 | 0 |
| Más rápida | 31 | 6 | 0 | 0 |

- Si tomo al azar una mejora que aguanta y otra que se deshace, la que aguanta es la más rápida el 82 % de las veces mezclando la mitad, y el 71 % mezclando todas.
- Probé otras medidas: la fertilidad de las crías cruzadas, el parecido con los antiguos y el largo del programa. Ninguna pasó del 65 %, en ninguno de los dos sentidos.
- Una primera medida de velocidad, que empezaba en el tick 200, no servía: las más rápidas ya habían ganado.
- También vi que en algunos mundos no se impone la mejora que suelto, sino otro programa que ya estaba. Aquí esos no cuentan. En los 086, 087 y 091 son 15 de 441, y quitarlos apenas cambia nada.

## Criterio

**Validez:** un mundo cuenta si, con un solo padre, lo que queda gana a la antigua por 9 a 1 y al menos la mitad son copias exactas de la mejora, y si terminan los duelos. Hacen falta 130.

Dos pruebas principales, por permutación, bilaterales, umbral p < 0,025 cada una. Comparan la velocidad de las mejoras que aguantan con la de las que se deshacen:

1. **Mezclando la mitad.** **Predigo** que la que aguanta es la más rápida al menos el 70 % de las veces.
2. **Mezclando todas.** **Predigo** que también, al menos el 60 %.

**Potencia,** aproximada, con 160 mundos repartidos como en el 091: más del 99 % si la primera es de verdad del 70 %, y cerca del 90 % si la segunda es del 65 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | La velocidad sin mezcla predice, en parte, qué deshace la mezcla: encaja con una carrera |
| Sí | No | Predice si la mezcla es parcial, no si es total |
| No | Cualquiera | Lo que vi en el 091 no se repite |

Si una prueba no sale, quedará sin decidir. Si sale por debajo del porcentaje que predigo, la predicción falla en el tamaño.

**Secundarias, sin umbral:** una de cada diez, la tabla por quintos, y cuántas se deshacen a cada lado de una velocidad de 0,025, la frontera entre el tercer quinto y el cuarto en el 091.

## Límites conocidos

- Es una correlación. Las mejoras rápidas pueden ser distintas en otras cosas, y no cambio la velocidad a propósito.
- La velocidad resume la ventaja de la mejora frente a esa población antigua; no dice de dónde viene.

## Ejecución

```sh
seq 92001 92200 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/092-se-puede-predecir/run.ts
node experiments/092-se-puede-predecir/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Cuentan 173 mundos; pedía 130.

1. **Mezclando la mitad:** la mejora que aguanta es la más rápida el 86 % de las veces (111 mundos que aguantan, 62 deshechos), p = 0,0001. Pedía el 70 %. Predicción cumplida.
2. **Mezclando todas:** también el 86 % (86 y 87 mundos), p = 0,0001. Pedía el 60 %. Predicción cumplida.

En las dos, p es la más baja que puede dar la prueba con 10.000 permutaciones.

| Velocidad, por quintos | Mundos | Deshecha, todas | La mitad | Una de cada diez |
|---|---|---|---|---|
| Más lenta | 35 | 28 | 25 | 11 |
| | 34 | 31 | 25 | 4 |
| | 35 | 19 | 9 | 2 |
| | 34 | 8 | 3 | 0 |
| Más rápida | 35 | 1 | 0 | 0 |

**Secundarias, sin umbral:** con la frontera de 0,025, traída del 091, mezclando todas se deshacen 78 de 102 mejoras lentas y 9 de 71 rápidas. Mezclando una de cada diez, las 17 que se deshacen son lentas.

## Conclusión

**Con medir lo deprisa que se extiende una mejora sin mezcla se acierta bastante bien si la mezcla la deshará.** La regla la saqué del 091 y en mundos nuevos funciona igual o mejor. De las más rápidas no se pierde casi ninguna; de las más lentas, la mayoría.

Encaja con una carrera: la mejora tiene que hacerse común antes de que la mezcla la rompa. Y une varias piezas. Empezar siendo común salva (086), mezclar poco salva (091) y extenderse deprisa salva (092).

**Consecuencia:** mezclarse a ciegas no frena todas las mejoras por igual. Deja pasar las grandes y borra sobre todo las pequeñas.

**Lo que no prueba:**

- Que la velocidad sea la causa. Las mejoras rápidas pueden ser distintas en otras cosas. Para probarlo hay que cambiar la carrera a propósito, con la misma mejora.
- Nada de mejoras muy pequeñas: aquí todas ganan solas por 9 a 1.

**Siguiente paso posible:** ayudar a la misma mejora sin tocarla. Por ejemplo, que nazca agrupada y se mezcle con vecinos, de modo que sus parejas ya la lleven.
