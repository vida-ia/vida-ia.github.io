# 059: ¿Aprenden a aguantar la mezcla?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mezclar puede romper un programa. Si una población lleva muchas generaciones mezclándose, quizá queden los programas que mejor lo aguantan. [Azevedo y otros (2006)](https://www.nature.com/articles/nature04488) lo vieron en redes de genes artificiales: reproducirse con pareja seleccionaba redes más robustas. ¿Pasa también aquí?

## Diseño

Los programas finales del 055 (semillas 55001 a 55090). Cada mundo tiene dos poblaciones con el mismo pasado: una siguió 175.000 ticks con **un solo padre** y otra **mezclándose con quien cría**. De cada una uso como madres solo a los programas fértiles, según la prueba del 058.

Cada población da 400 crías de cada tipo, con los mismos sorteos en las dos:

- **Con un extraño:** la madre recibe un trozo de un programa fértil de otro mundo (la semilla siguiente), de antes de que nadie se mezclara. Los extraños son los mismos para las dos poblaciones.
- **Con una mutación:** una instrucción al azar pasa a ser otra cualquiera.
- **Con cuatro mutaciones,** para el control.
- **Con pareja de su propia población,** como dato secundario.

**La medida** es cuántas de esas crías son fértiles.

## Qué he visto antes de lanzar

En tres poblaciones de fuera (55990 a 55992), sin separar las dos clases de madre: son fértiles cerca del 88 % de las crías con un extraño y del 70 % con una mutación. Hay sitio para subir y para bajar. Sí vi que las poblaciones que se mezclan tienen programas más cortos (unas 13 instrucciones frente a 18), y eso ha pesado en mi segunda predicción.

## Criterio

**Validez y control positivo:** cuatro mutaciones dejan menos crías fértiles que una en al menos 7 de cada 10 mundos. Un mundo cuenta si hay al menos 20 madres fértiles en cada población y 20 extraños. Hacen falta 75.

**Efecto mínimo que me importa:** 7 de cada 10 mundos; la potencia es del 93 % con 90 mundos y del 89 % con 75.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **Con un extraño:** más crías fértiles si la madre viene de la población que se mezcla. **Predigo** que sí.
2. **Con una mutación:** **predigo** que al revés, que tendrá menos. Un programa más corto tiene menos instrucciones de sobra. Es lo contrario de lo que esperaría por el trabajo de Azevedo.

| 1 | 2 | Lectura |
|---|---|---|
| Más | Más | Mezclarse los hace robustos en general, como en ese trabajo |
| Más | Menos | Aguantan la mezcla en particular, a costa de lo demás |
| Más | Sin diferencia clara | Aguantan la mezcla; de lo demás no digo nada |
| Menos | Cualquiera | Mezclarse no enseña a aguantar la mezcla |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,2) da p < 0,025.

**Secundarias, sin umbral:** crías con pareja propia, longitud de los programas, cuántas instrucciones cambia el extraño y si la longitud explica las diferencias.

## Límites conocidos

- Son poblaciones del 055, usadas también en el 056 y el 057, aunque nunca medí esto en ellas.
- El trozo se elige en proporción a la longitud. En un programa corto, el extraño cambia una parte mayor.
- El mundo de cada semilla presta los extraños a la anterior, así que los mundos no son del todo independientes.
- Solo mido si la cría es fértil, no si compite bien.

## Ejecución

Necesita antes los programas finales del 055, en `runs/055`.

```sh
seq 55001 55090 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/059-aguantar-la-mezcla/run.ts
node experiments/059-aguantar-la-mezcla/analyze.ts
```

## Resultados

Ejecutado el 2026-12-25. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Los 90 mundos son válidos, y cuatro mutaciones dejan menos crías fértiles que una en 90 de 90.

1. **Con un extraño:** más crías fértiles si la madre viene de la población que se mezcla, en 65 de 90 mundos, p = 3 × 10⁻⁵. Predicción cumplida.
2. **Con una mutación:** sin diferencia. Gana en 52 de 90, p = 0,17, y la prueba de equivalencia se cumple (p = 0,009): si hay un efecto, es menor que el que me importaba. Predicción fallida.

| Crías fértiles (mediana) | Un solo padre | Mezclándose |
|---|---|---|
| Con un extraño | 49 % | 60 % |
| Con una mutación | 71 % | 73 % |
| Con cuatro mutaciones | 35 % | 40 % |
| Con pareja de su población | 94 % | 96 % |

## Conclusión

**Es la tercera fila de la tabla: aprenden a aguantar la mezcla, y solo eso.** Lo que ganan les sirve con trozos de otro programa que funciona, incluso de un mundo que nunca vieron. Frente a un cambio al azar siguen casi igual que los demás.

**No repite lo de Azevedo y otros,** que vieron más robustez frente a mutaciones. Sus redes de genes y mis programas se parecen poco, así que no lo contradice: dice que aquí no se ve.

**Por qué fallé la segunda:** aposté porque en el ensayo los programas que se mezclan eran bastante más cortos. En los 90 mundos miden casi lo mismo (19 instrucciones frente a 20). Tres semillas me engañaron.

**Con el 055:** aguantar mejor la mezcla no les basta. En ese experimento, los de un solo padre seguían compitiendo mejor.
