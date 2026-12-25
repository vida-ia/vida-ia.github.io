# 052: ¿Mejoran solo porque nacen más?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 051, matar al azar a la mitad de la población cada 500 ticks hizo que compitiera mejor en un mundo lleno: ganó a la de vida tranquila en 64 de 90 mundos. Era una medida secundaria. ¿Se repite? Y si se repite, ¿es solo porque nacen más crías, y con ellas hay más mutaciones y más selección?

## Diseño

90 mundos normales nuevos (semillas 52001 a 52090) hasta el tick 25.000. Desde ahí, dos futuros:

- **Tranquilo:** como hasta ahora, hasta el tick 400.000.
- **Con muertes:** cada 500 ticks, cada criatura muere con probabilidad de un medio, esté donde esté. La comida se queda.

Del futuro con muertes se guardan dos momentos:

- **Mismo tiempo:** el tick 400.000.
- **Mismos nacimientos:** el primer tick en que han nacido tantas crías como en todo el futuro tranquilo. Si no ha llegado en el tick 400.000, sigue hasta el 800.000 como máximo.

Las medidas son las del 051:

- **Competir:** duelo de 600 contra 600 en un mundo lleno, sin comida inicial ni mutación, 3.000 ticks, media de 4.
- **Colonizar:** vivos en el tick 100 al soltar 50 individuos solos en un mundo vacío con comida. Media de 8, en logaritmo de vivos más uno.

## Criterio

**Control positivo:** el mismo duelo distinguió estos dos tipos de futuro en el 051 (64 de 90, p = 0,00008).

**Validez:** al menos 75 mundos con todas las medidas, incluido el momento de mismos nacimientos.

**Efecto mínimo que me importa:** que uno gane en al menos 7 de cada 10 mundos. Con 90 mundos, la potencia es del 93 %, y la equivalencia se confirmaría en el 93 % de los casos si no hubiera ninguna diferencia.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una:

1. **¿Se repite?** Con el mismo tiempo, el futuro con muertes gana al tranquilo en un mundo lleno. **Predigo** que sí, en más de la mitad de los mundos.
2. **¿Queda ventaja con los mismos nacimientos?** Duelo entre el futuro con muertes, en ese momento, y el tranquilo. **Predigo** que no: que serán equivalentes, con margen de 0,2 y umbral 0,025.

La predicción 2 es una ausencia, pero no basta con no ver diferencia: tiene que cumplirse la prueba de equivalencia.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Equivalentes | Nacer más basta para explicar la ventaja, salvo un efecto pequeño |
| Sí | Ganan las muertes | Morir más ayuda por algo más que nacer más |
| Sí | Gana el tranquilo | Las muertes aprovechan peor cada nacimiento, y lo compensan con cantidad |
| Sí | Ni diferencia ni equivalencia | Se repite, pero no se sabe por qué |
| No | Cualquiera | La sorpresa del 051 no se confirma, y la 2 no se interpreta |

Si salen a la vez diferencia y equivalencia, hay un efecto, y es pequeño.

**Secundarias, sin umbral:** las mismas dos comparaciones colonizando, y en qué tick se igualan los nacimientos.

## Límites conocidos

- Igualar nacimientos no iguala el tiempo: el futuro con muertes tendrá normalmente menos ticks. Si el tiempo importara por sí mismo, jugaría en su contra.
- Un nacimiento no es una generación, y tampoco cuentan cuántas mutaciones útiles hubo.
- Los mundos que no igualen los nacimientos quedan fuera. Serán los que menos crían con muertes, así que podrían sesgar la prueba. Se dirá cuántos son.

Una ejecución de prueba con edades diez veces menores (semilla 52900) comprueba que el programa funciona. No se usa.

## Ejecución

```sh
seq 52001 52090 | xargs -P 2 -L 1 node --max-old-space-size=256 experiments/052-solo-nacen-mas/run.ts
node experiments/052-solo-nacen-mas/analyze.ts
```

## Resultados

Ejecutado entre el 2026-12-24 y el 2026-12-25. Datos en `results.json`. La falta de memoria lo cortó con 61 mundos hechos; se reanudó sin mirar resultados y sin perder ninguno.

**Validez:** se cumple. Hay 89 mundos con todas las medidas. En el otro (semilla 52050) la población con muertes se extinguió antes de igualar los nacimientos, así que queda fuera de las dos pruebas.

1. **La sorpresa no se confirma:** con el mismo tiempo, el futuro con muertes gana en un mundo lleno en 55 de 89 mundos, p = 0,033. El umbral era 0,025. Predicción fallida.
2. **Con los mismos nacimientos:** gana en 38 de 89, p = 0,20, y la prueba de equivalencia se cumple, p = 0,007. Es lo que predije, pero la tabla dice que, si falla la primera, esta no se interpreta.

| Secundarias, sin umbral | Mundos | p |
|---|---|---|
| Con el mismo tiempo, el futuro con muertes coloniza mejor que el tranquilo | 65 de 89 | 0,00002 |
| Con los mismos nacimientos, también | 67 de 89 | 0,000002 |

Los nacimientos se igualan hacia el tick 264.000 (mediana). En 10 mundos hizo falta pasar del 400.000. Con el mismo tiempo nacen 1,6 veces las crías del futuro tranquilo (mediana).

## Conclusión

**No se confirma que las muertes al azar hagan competir mejor en un mundo lleno.** Tampoco queda descartado: con el mismo tiempo no hay equivalencia (p = 0,06), y el resultado va en la misma dirección que en el 051. Si el efecto existe, es probable que sea menor que los 64 de 90 de entonces. Suele pasar cuando se elige una medida porque sorprendió: parte de lo que llamó la atención era suerte.

**Lo que sí se repite es la colonización.** El 051 la probó como medida principal, y aquí vuelve a salir en mundos nuevos.

**Visto como medida secundaria:** esa mejora sigue ahí con los mismos nacimientos, así que nacer más no parece ser la causa. Pero en ese momento han pasado menos ticks, y colonizar se estropea con el tiempo si no se usa. Haría falta una prueba propia.

**La pregunta del título se queda sin respuesta:** no se puede explicar una ventaja que no se ha confirmado.
