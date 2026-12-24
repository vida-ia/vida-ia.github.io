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
