# 057: ¿De dónde salen los estériles?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 055, los nacimientos se hundían cuando cualquiera podía ser pareja. En el 056 solté estériles y no invadieron, pero seguían naciendo cinco veces menos crías. Contaba como estéril solo a quien no tiene la instrucción de reproducirse. Ahora cuento a los que no crían, tengan la instrucción o no, y pregunto cómo nace cada uno: ¿los crea la mezcla de dos programas que funcionan, o vienen de una pareja que ya era estéril?

## Diseño

**La prueba de fertilidad** (`fertility.ts`): el programa, solo en un mundo pequeño con comida, tiene hasta 9 intentos de 60 ticks (3 sorteos por 3 energías iniciales) para tener una cría. Si no la tiene, cuenta como estéril.

Las 90 poblaciones finales de "solo quien cría" del 055 (semillas 55001 a 55090). De cada una salen 1.200 fundadores en un mundo lleno, **todos fértiles según la prueba**. **Sin mutación:** solo la mezcla puede crear un programa nuevo. Los mismos fundadores, en los mismos sitios, siguen 30.000 ticks con tres reglas: sin mezcla, solo quien cría puede ser pareja, o puede serlo cualquiera de los vivos.

En cada nacimiento con mezcla anoto si la pareja era estéril y si la cría lo es.

## Qué he visto antes de lanzar

En poblaciones de fuera del experimento (55990 a 55992):

- **La prueba acierta:** la pasan entre el 99 y el 100 % de los programas a los que vi tener crías, y ninguno de 300 a los que quité la instrucción.
- En las poblaciones finales del 055 solo la pasan entre el 50 y el 75 %. Es decir, los fundadores del 056 ya llevaban muchos estériles que no conté.
- Con "cualquiera", cerca del 38 % de las parejas eran estériles. **Lo vi al medir el tiempo, así que ya sé que aparecen y no lo cuento como predicción.** No he mirado cuántas crías salen estériles en ningún caso.

## Criterio

**Validez:** sin mezcla no aparece ningún estéril en ningún mundo; en la mediana de los mundos, menos del 5 % de los padres que crían suspenden la prueba; y hacen falta 75 mundos sin extinciones y con al menos 30 nacimientos de cada tipo de pareja con "cualquiera".

**Efecto mínimo que me importa:** 7 de cada 10 mundos; la potencia es del 93 % con 90 mundos y del 89 % con 75.

Dos pruebas principales con "cualquiera", binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **¿Se contagia?** La proporción de crías estériles es mayor con pareja estéril que con pareja fértil. **Predigo** que sí.
2. **¿De dónde viene la mayoría?** Más de la mitad de las crías estériles tiene una pareja estéril. **Predigo** que sí, aunque haya menos parejas estériles que fértiles.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | La esterilidad se contagia, y ese es su origen principal |
| Sí | No, la mayoría viene de pareja fértil | Se contagia, pero sobre todo la crea la mezcla de programas que funcionan |
| No o al revés | No, la mayoría viene de pareja fértil | La crea la mezcla. Que la pareja sea estéril no la empeora |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,2) da p < 0,025.

**Secundarias, sin umbral:** proporción de estériles con cada regla en cada momento, crías estériles por tipo de pareja también con "solo quien cría", y nacimientos.

## Límites conocidos

- Son poblaciones del 055, ya usadas en el 056. Es otra pregunta, no una réplica.
- Estéril quiere decir "no cría estando solo y con comida". Un programa que solo criase entre vecinos contaría como estéril.
- Las crías muertas en su primer tick no se cuentan.
- La pareja estéril no se asigna al azar: puede parecerse más o menos al padre que una fértil. La primera prueba dice que van juntas, no por qué.

## Ejecución

Necesita antes los programas finales del 055, en `runs/055`.

```sh
seq 55001 55090 | xargs -P 3 -L 1 node --max-old-space-size=256 experiments/057-de-donde-salen/run.ts
node experiments/057-de-donde-salen/analyze.ts
```

## Resultados

Ejecutado el 2026-12-25. Datos en `results.json`.

**Validez: se cumple, con un problema en la prueba.** Sin mezcla no apareció ningún estéril en ninguno de los 86 mundos que arrancaron. Quedan 78 válidos, de los 75 que hacían falta: 4 no pudieron empezar y otros 8 tuvieron menos de 30 nacimientos de algún tipo de pareja. En el mundo mediano casi ningún padre suspende la prueba (0,01 %), pero en el peor la suspende el 72 %.

1. **Se contagia:** la proporción de crías estériles es mayor con pareja estéril en 77 de 78 mundos, p = 5 × 10⁻²². Predicción cumplida.
2. **La mayoría viene de una pareja estéril:** en 60 de 78 mundos, p = 2 × 10⁻⁶. Predicción cumplida.

| Crías estériles (mediana) | |
|---|---|
| "Cualquiera", pareja fértil | 0,6 % |
| "Cualquiera", pareja estéril | 35 % |
| "Solo quien cría", pareja fértil | 0,03 % |

| Proporción de estériles (mediana) | Al principio | 1.000 | 3.000 | 10.000 | 30.000 |
|---|---|---|---|---|---|
| Sin mezcla | 0 % | 0 % | 0 % | 0 % | 0 % |
| Solo quien cría | 0 % | 0,7 % | 0,2 % | 0,2 % | 0,1 % |
| Cualquiera | 0 % | 2 % | 4 % | 14 % | 29 % |

Con "cualquiera" nacen menos de la mitad de crías que en los otros dos (139.000 frente a 304.000 y 316.000, medianas).

## Dónde falla la prueba

En cuatro poblaciones (55040, 55053, 55078 y 55081) ningún programa la pasó, aunque venían de criar. Miré a los padres reales y tampoco la pasan. Parecen programas que solo crían cuando tienen a alguien al lado, y la prueba los pone solos. Estaba entre los límites conocidos, pero es más común de lo que esperaba.

**Visto después:** repetí las cuentas solo con los 58 mundos donde la prueba casi nunca suspende a un padre (menos del 1 %) y acepta al menos a 1 de cada 5 programas de partida. Sale lo mismo: 58 de 58 en la primera y 45 de 58 en la segunda.

## Conclusión

**Es la primera fila de la tabla: la esterilidad se contagia, y ese es su origen principal.** Mezclar dos programas que funcionan casi nunca los rompe. Pero de vez en cuando sale un estéril, y si puede prestar, una de cada tres crías que lo tienen de pareja sale estéril también. Partiendo de cero, llegan a casi un tercio de la población y siguen subiendo cuando acaba el experimento.

**La idea del 055 se recupera en parte.** En el 056 no los vi invadir, y solo contaba a los que no tienen la instrucción de reproducirse. Contados por lo que hacen, van de cero al 29 %.

**Lo que no demuestra:** las parejas estériles no se asignan al azar. Abundan más hacia el final, cuando la población ha cambiado, así que parte de la diferencia podría venir del momento y no de la pareja. Y son las mismas poblaciones del 055 y el 056: falta repetirlo en mundos nuevos.

**Siguiente paso posible:** en poblaciones nuevas, dar a la misma madre, en el mismo momento, una pareja fértil y una estéril elegidas al azar. Y una prueba de fertilidad que incluya vecinos.
