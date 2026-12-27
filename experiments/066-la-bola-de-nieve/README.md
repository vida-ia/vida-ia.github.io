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

## Resultados

Ejecutado el 2026-12-27, sin paradas. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Los 150 mundos son válidos, y la fertilidad entre hermanas baja en 130 de 149.

1. **Las hermanas dejan de entenderse:** a los 40.000 ticks sus crías son menos fértiles que las de una misma hermana en 136 de 149 mundos, p = 5e-27. Predicción cumplida.
2. **Sin veredicto:** el choque crece más en la segunda mitad en 62 de 150 mundos. La diferencia no llega al umbral (p = 0,041, y pedía 0,025) y la equivalencia tampoco (p = 0,063). Predije "sin diferencia" y no puedo afirmarlo.

Lo que duda es si se frenan, no si se aceleran. Que la segunda mitad ganara en 65 de cada 100 mundos o más, como pediría una bola de nieve visible, es incompatible con estos datos (una cola de la misma prueba de equivalencia, p = 3e-9).

| Ticks separadas | 0 | 10.000 | 20.000 | 30.000 | 40.000 |
|---|---|---|---|---|---|
| Crías fértiles entre hermanas (mediana) | 84 % | 80 % | 72 % | 66 % | 64 % |
| Crías fértiles dentro de una hermana (mediana) | 85 % | 86 % | 88 % | 89 % | 91 % |
| Instrucciones idénticas entre hermanas (mediana) | 62 % | 38 % | 25 % | 22 % | 17 % |
| Choque (media) | 0,19 | 0,30 | 0,38 | 0,42 | 0,47 |
| Mundos con menos de la mitad de crías fértiles | 0 | 9 | 21 | 29 | 36 |

Por cada diferencia nueva, el choque crece más en la segunda mitad en 87 de 139 mundos (p = 0,004). Era una medida secundaria y avisé de que favorece a la bola de nieve sin merecerlo, así que no la uso para concluir nada.

## Conclusión

**Dos poblaciones separadas dejan de entenderse poco a poco, y no se ve ninguna bola de nieve en el tiempo.** Si acaso, van más deprisa al principio, pero eso queda sin decidir.

No hay un momento en el que se rompa todo. Tras 40.000 ticks, en el mundo típico casi dos de cada tres crías mezcladas todavía pueden criar. Y los mundos son muy distintos entre sí: desde un 20 % de crías fértiles hasta el 100 %.

**Lo que no prueba:** que Orr se equivoque. Su bola de nieve cuenta choques entre pares de cambios, y yo mido fertilidad. Si muchos choques estropean a las mismas crías, la bola puede estar ahí sin verse.

**Siguiente paso posible:** ver si un hilo de contacto, unos pocos viajeros de vez en cuando, basta para que las hermanas se sigan entendiendo.
