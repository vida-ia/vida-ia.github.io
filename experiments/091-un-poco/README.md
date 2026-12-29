# 091: ¿Mezclarse poco deja de deshacer mejoras?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 064, mezclar todas las crías retrasaba la adaptación, y mezclar una de cada diez empataba con un solo padre. En el 086, mezclarlas todas deshacía mejoras raras. Sospecho que son la misma historia, pero el 064 no podía demostrarlo: cualquier daño por mezclar baja al mezclar menos. Aquí mido directamente si, mezclando poco, las mejoras dejan de deshacerse.

## Antecedentes

- El 064, el 086, el 087 y el 090.
- Al cerrar el 090 propuse "mezclarse solo de vez en cuando" como si fuera nuevo. No lo era: es el 064. Lo nuevo aquí es medir la causa.
- No he buscado trabajos nuevos.

## Diseño

200 mundos nuevos (semillas 91001 a 91200), con la preparación del 087: 25.000 ticks con migajas, donde guardo la población **antigua**, y 40.000 con banquetes y un solo padre. De ahí sale un programa **mejorado** que, él solo, gana a la antigua por 9 a 1.

Suelto 60 copias suyas entre 1.140 antiguos, 10.000 ticks sin mutación. Hay cuatro casos, iguales en todo menos en cuántas crías se mezclan:

- **Ninguna:** un solo padre.
- **Una de cada diez.**
- **La mitad.**
- **Todas.**

La pareja es siempre cualquiera de los vivos.

**La medida** es la del 086: un duelo entre la población que deja cada mezcla y la que deja un solo padre, con los lados cambiados la mitad de las veces. La mejora está **deshecha** con el 25 % de los descendientes o menos, y hay **ganancia** con el 75 % o más.

## Qué he visto antes de lanzar

Veinte mundos de ensayo (91901 a 91920), que no se usan. Dieciséis sirven. La mejora se deshace en 8 mezclando todas, en 3 mezclando la mitad y en ninguno mezclando una de cada diez.

## Criterio

**Validez:** un mundo cuenta si aparece un programa mejorado, si con un solo padre lo que queda gana a la antigua por 9 a 1, y si terminan los duelos. Exigir que se imponga es la lección del 090. Hacen falta 140.

Dos pruebas principales, binomiales y bilaterales sobre los mundos en que solo uno de los dos casos deshace la mejora, umbral p < 0,025 cada una:

1. **Una de cada diez contra todas.** **Predigo** que mezclando una de cada diez se deshace menos, y que el total de mundos deshechos es como mucho la cuarta parte.
2. **Una de cada diez contra la mitad.** **Predigo** que también se deshace menos.

**Potencia,** por simulación. La primera, con diferencias mucho menores que las del ensayo, pasa del 99 %. La segunda, con 160 mundos: 93 % si la mitad deshace ella sola en 15 de cada 100 y una de cada diez en 3; si son 12 y 3, 74 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Mezclar poco protege las mejoras, y cuanto menos, mejor. El 064 y el 086 encajan |
| Sí | No | Mezclar poco protege, pero no sé si más que mezclar la mitad |
| No | Cualquiera | El empate del 064 no se explica porque las mejoras dejen de deshacerse |

Si una prueba no sale, quedará sin decidir.

**Secundarias, sin umbral:** la mitad contra todas, en cuántos mundos hay ganancia, y en cuántos queda cada mezcla por encima y por debajo del empate. Esto último diría si mezclarse un poco llega a aportar algo.

## Límites conocidos

- La mejora ya está hecha y no hay mutación. No digo nada de encontrarla.
- Son mejoras grandes, que ganan solas y por mucho.
- Aunque salgan las dos, no prueba que deshacer mejoras sea todo el coste del 064. El 088 ya apuntaba a que hay más.

## Ejecución

```sh
seq 91001 91200 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/091-un-poco/run.ts
node experiments/091-un-poco/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Cuentan 166 mundos; pedía 140. En 18 no apareció ningún programa mejorado, y en 15 no se impuso ni con un solo padre. En el otro no terminaron todos los duelos.

1. **Una de cada diez contra todas:** la mejora se deshace solo mezclándolas todas en 79 mundos, y solo mezclando una de cada diez en 2, p = 3e-21. En total, 14 mundos contra 91; pedía como mucho la cuarta parte. Predicción cumplida.
2. **Una de cada diez contra la mitad:** 52 contra 4, p = 1e-11. Predicción cumplida.

| De 166 mundos | Todas | La mitad | Una de cada diez |
|---|---|---|---|
| Deshecha | 91 | 62 | 14 |
| Ganancia | 10 | 10 | 8 |
| Empate exacto | 40 | 61 | 105 |
| Por encima del empate | 18 | 27 | 23 |
| Por debajo del empate | 108 | 78 | 38 |

**Secundarias, sin umbral:** mezclar la mitad deshace menos que mezclarlas todas (40 contra 11). Mezclando una de cada diez, la población queda por debajo de la de un solo padre más veces que por encima, 38 contra 23.

## Conclusión

**Mezclar poco protege las mejoras, y cuanto menos, mejor.** El 064 y el 086 encajan: mezclar una cría de cada diez sale casi gratis al menos en parte porque la mejora se extiende casi siempre entera. Con todas mezcladas se pierde en más de la mitad de los mundos.

**Tampoco aquí aparece una ventaja de mezclarse.** Las ganancias son casi las mismas con las tres cantidades, 10, 10 y 8 mundos. Mezclar más no trae más premios, solo más pérdidas.

**Lo que no prueba:**

- Que esto sea todo el coste de mezclarse. El 088 apunta a que hay más.
- Que mezclar un poco sea gratis del todo: en 14 mundos la mejora se deshizo igual.
- Nada sobre encontrar mejoras, porque aquí no hay mutación.

**Siguiente paso posible:** una mejora debería sobrevivir si crece más deprisa de lo que la mezcla la rompe. Medir las dos cosas por separado y ver si basta para acertar, mundo a mundo, cuáles se deshacen.
