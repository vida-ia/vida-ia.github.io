# 066: ¿Cuánto tardan dos hermanas en dejar de entenderse?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 065, dos poblaciones que habían pasado 50.000 ticks separadas ya casi no podían mezclarse: cuatro de cada diez crías salían estériles. ¿Cómo se llega ahí, poco a poco o cada vez más deprisa?

La teoría clásica (Orr, 1995) propone lo segundo y lo llama bola de nieve. Cada cambio nuevo en una familia puede chocar con todos los que ya hizo la otra, así que los choques crecerían con el cuadrado del tiempo.

## Antecedentes

Solo he leído resúmenes, no los textos completos. Una [tesis con organismos digitales](https://d.lib.msu.edu/etd/1720) cuenta que las incompatibilidades entre pares de cambios sí crecen con el cuadrado del tiempo. [Kalirad y Azevedo (2017)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5419482) ponen a prueba la bola de nieve con un modelo de ARN. En seres vivos los resultados son mixtos. Yo no cuento choques entre pares: mido crías que no pueden criar.

## Diseño

150 mundos nuevos (semillas 66001 a 66150), reglas de `baseline`, accidentes de siempre y un solo padre. En cada uno:

1. **Pasado común:** 25.000 ticks.
2. **Dos hermanas:** cada una empieza con 1.200 programas sacados de ese pasado y evoluciona separada 40.000 ticks.
3. **Miradas** a los 0, 10.000, 20.000, 30.000 y 40.000 ticks. En cada una hago 1.000 crías mezcladas en el laboratorio, con un progenitor fértil de cada hermana, y miro cuántas pueden criar. Para comparar, otras 1.000 con los dos progenitores de la misma hermana. Estas crías no vuelven al mundo.

**La medida** es el choque: menos el logaritmo de la parte de crías fértiles. Así, causas independientes se suman: si cada mitad del tiempo deja fértiles a 8 de cada 10, el choque crece lo mismo en las dos aunque queden 64 de cada 100.

## Qué he visto antes de lanzar

En doce semillas de fuera (66981 a 66992) he pasado el análisis completo, también las pruebas principales:

- Las crías fértiles entre hermanas bajan del 86 % al 65 % en el mundo típico. Dentro de la misma hermana se quedan cerca del 88 %.
- El choque crece más en la segunda mitad en 5 de 12 mundos. No se ve bola de nieve.

Mi predicción sale de ahí, no de la teoría.

**¿Vería una bola de nieve si la hubiera?** Repartí el choque medio de esos doce mundos como manda el cuadrado (una cuarta parte en la primera mitad y tres en la segunda) y le sumé el ruido observado: crece más en la segunda mitad en 11 de 12. Es una cuenta aproximada, pero queda lejos del mínimo que busco.

## Criterio

**Validez:** hacen falta 120 mundos con crías en todas las miradas. **Control positivo:** separarse estropea la mezcla. La parte de crías fértiles entre hermanas baja de 0 a 40.000 ticks en al menos 7 de cada 10 mundos.

**Efecto mínimo que me importa:** 65 de cada 100 mundos; la potencia es del 91 % con 150 mundos y del 85 % con 120.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **A los 40.000 ticks, ¿son menos fértiles las crías entre hermanas que las de una misma hermana?** **Predigo** que sí.
2. **¿Crece más el choque en la segunda mitad (de 20.000 a 40.000) que en la primera (de 0 a 20.000)?** **Predigo** que no hay diferencia.

| 1 | 2 | Lectura |
|---|---|---|
| Menos fértiles | Más en la segunda | Bola de nieve |
| Menos fértiles | Sin diferencia | Se separan a ritmo constante: no hay bola de nieve |
| Menos fértiles | Más en la primera | Se separan deprisa al principio y luego se frenan |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,15) da p < 0,025.

**Secundarias, sin umbral:** la curva completa, cuánto se parecen los programas en cada mirada, cuántos mundos bajan de la mitad de crías fértiles, y el choque ganado por cada diferencia ganada.

## Límites conocidos

- La bola de nieve habla de choques entre pares de cambios, y yo mido su efecto sobre la fertilidad. Si muchos choques estropean a las mismas crías, la curva se aplana y la bola podría existir sin que yo la vea.
- Si las hermanas cambian cada vez más despacio, el tiempo no equivale a número de cambios. La medida por diferencia intenta corregirlo, pero el parecido entre programas tiene un suelo: a partir de ahí, los cambios nuevos no se notan. Esa medida favorece a la bola de nieve sin merecerlo.
- La mezcla copia un trozo de la misma posición. Con otra manera de mezclar, el reloj podría ser distinto.
- 40.000 ticks pueden ser pocos para ver el final.

## Ejecución

```sh
seq 66001 66150 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/066-la-bola-de-nieve/run.ts
node experiments/066-la-bola-de-nieve/analyze.ts
```
