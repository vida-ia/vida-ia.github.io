# 084: ¿Cómo se separan?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 083, girar los programas casi nunca bastaba para que dos hermanas volvieran a entenderse. Entonces, ¿cómo se separaron? Sus piezas vitales podrían estar en otro orden, a otra distancia, o ser otras distintas.

## Antecedentes

Los experimentos 081 a 083. No he buscado trabajos nuevos. La herramienta con que alineo los programas es la de Needleman y Wunsch, la clásica para comparar secuencias de ADN y proteínas.

## La sospecha

Mirando programas de ensayo uno al lado del otro, las hermanas suelen tener las mismas piezas en el mismo orden. Lo que cambia es que a una le ha entrado una instrucción por el medio, o le falta, y todo lo que viene detrás queda corrido.

Si es eso, tendría que bastar con **meter huecos** donde hacen falta.

## Diseño

100 mundos nuevos (semillas 84001 a 84100): 25.000 ticks de pasado común y dos hermanas separadas durante 40.000, siempre con un solo padre. De cada una tomo hasta doce programas fértiles.

Un **hueco** es una instrucción que no hace nada. Al meterlo corrijo los saltos para que caigan en la misma instrucción que antes, así que el programa actúa igual. Hay tests que lo comprueban.

Cruzo 300 parejas de tres formas, con las mismas parejas:

- **Intactas.**
- **Alineadas:** los huecos van donde enfrentan más instrucciones del mismo tipo de los dos programas.
- **Con huecos al azar:** los mismos huecos en cada programa, pero en cualquier sitio.

La medida es qué parte de las crías puede criar. Una pareja cuenta solo si todas sus versiones siguen siendo fértiles.

## Qué he visto antes de lanzar

Veinte mundos de ensayo (84901 a 84920), que no se usan:

- Alineadas ganan a huecos al azar en 20 de 20, con una mediana de 23 puntos.
- Alineadas ganan a intactas en 17 de 20, con una mediana de 14 puntos.

Esta vez el ensayo es de veinte mundos, porque en el 083 cinco me llevaron a prometer demasiado.

## Criterio

**Validez:** un mundo cuenta si hay al menos tres programas fértiles en cada hermana y se pueden hacer al menos la mitad de los cruces. Hacen falta 85.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una, y con un tamaño mínimo en la mediana de los mundos válidos:

1. **¿Importa dónde van los huecos?** Alineadas contra huecos al azar. **Predigo** más crías fértiles alineadas, con al menos 15 puntos.
2. **¿Se reconcilian?** Alineadas contra intactas. **Predigo** más crías fértiles alineadas, con al menos 10 puntos.

**Potencia,** si ocurre en 70 de cada 100 mundos: 92 % con 85 mundos.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Se separaron sobre todo porque sus piezas se corrieron, y volver a enfrentarlas las reconcilia |
| Sí | No | El sitio de los huecos importa, pero lo que las separa es otra cosa |
| No | Sí | Los huecos ayudan por sí mismos, caigan donde caigan |
| No | No | No se separaron por un simple corrimiento |

Una prueba significativa pero por debajo del tamaño mínimo cuenta como predicción fallada en el tamaño. Si no es significativa, quedará sin decidir, salvo que pase la de equivalencia (margen de 0,20, p < 0,025).

**Secundarias, sin umbral:** qué parte de las vitales tiene enfrente una instrucción del mismo tipo antes y después de alinear, cuánto de lo perdido se recupera donde menos del 80 % de las crías intactas son fértiles, y cuántos huecos hacen falta.

## Límites conocidos

- Alineo todas las instrucciones, no solo las vitales.
- Al corregir un salto cambia su número. Eso puede influir en las crías, pero les pasa igual a las dos versiones con huecos.
- Los programas alineados son algo más largos. Los de huecos al azar, exactamente igual de largos.
- Para esta mezcla, que copia bloques en el mismo sitio. No hablo de otras.

## Ejecución

```sh
seq 84001 84100 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/084-como-se-separan/grow.ts
seq 84001 84100 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/084-como-se-separan/measure.ts
node experiments/084-como-se-separan/analyze.ts
```

## Resultados

Ejecutado la mañana del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez:** se cumple, con los 100 mundos.

1. **Importa dónde van los huecos:** alineadas ganan a huecos al azar en 96 de 98 mundos (2 empates), p = 3e-26. Mediana de 19 puntos; pedía 15. Predicción cumplida.
2. **Se reconcilian:** alineadas ganan a intactas en 88 de 97 mundos (3 empates), p = 2e-17. Mediana de 17 puntos; pedía 10. Predicción cumplida.

| Mediana de 100 mundos | Crías cruzadas fértiles |
|---|---|
| Intactas | 64 % |
| Con huecos al azar | 64 % |
| Alineadas | 89 % |

**Secundarias, sin umbral:**

- **Las piezas siguen ahí.** Antes de alinear, el 46 % de las vitales tenía enfrente una instrucción del mismo tipo. Después, el 97 %.
- **Hacen falta pocos huecos:** unos cuatro, sumando los de los dos programas.
- **Donde menos del 80 % de las crías eran fértiles** (73 mundos), alinear recupera el 58 % de lo perdido.
- **Los huecos por sí mismos no ayudan:** al azar contra intactas, 47 de 97 mundos, y la prueba de equivalencia descarta una diferencia grande.

## Conclusión

**Dos hermanas se separan sobre todo porque sus piezas se corren de sitio, no porque sean otras.** Llevan 40.000 ticks sin verse y conservan casi las mismas piezas vitales en el mismo orden. Basta con volver a ponerlas enfrente para recuperar más de la mitad de lo perdido.

Encaja con lo que faltaba en el 083: un giro lo mueve todo a la vez, y lo que hace falta son huecos en puntos concretos.

**Lo que no explica:** el 42 % que no se recupera. Puede venir de los números que lleva cada instrucción, como el tamaño de un salto, que aquí no miro. Además, en 9 mundos alinear empeoró las cosas.

**Lo que no prueba:** nada para una mezcla que buscara el trozo equivalente en vez de copiar en el mismo sitio. Aquí la incompatibilidad depende de que mi mezcla no sabe alinear.

**Siguiente paso posible:** justo eso. En los seres vivos, el ADN se recombina sobre todo entre trozos que se parecen, no por su número de sitio. Si mi mezcla alineara antes de copiar, ¿tardarían más dos hermanas en dejar de entenderse?
