# 133: ¿Cuántas copias son demasiadas?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 130, un programa aguantaba a los parásitos siendo uno de cada veinte y se hundía siendo la mitad. ¿Dónde empieza el peligro? Y al que es raro, ¿los parásitos solo lo dejan en paz o le ayudan, porque castigan a los demás?

## Diseño

300 mundos nuevos (semillas 133001 a 133300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. De cada uno cojo **un programa**, elegido como en el 130: el más repetido de los que pueden vivir solos. Lo pongo en un mundo lleno con los demás programas de su población que se diferencian de él en más de 9 instrucciones. Al empezar es **uno de cada 40, de cada 20, de cada 10, de cada 5 o la mitad**.

Partidas de 2.000 ticks, cuatro de cada tipo, con mutación y sin el escalón en lo que cuesta vivir: **sin parásitos** y con los **intermedios** (3 crías por víctima).

**La medida:** en cuántas partidas tiene a los 500 ticks más parte del mundo que al empezar. Las partidas donde no queda nadie no cuentan.

## Qué he visto antes de lanzar

Un prototipo de 8 mundos (133931 a 133938) y **un ensayo de 30** (133901 a 133930), que no se usan. Partidas del ensayo en que gana terreno a los 500 ticks:

| Al empezar es | Sin parásitos | Con parásitos | Mundos en que los parásitos le ayudan o le perjudican |
|---|---|---|---|
| Uno de cada 40 | 51 de 120 | 58 de 120 | 11 y 9 |
| Uno de cada 20 | 60 de 120 | 76 de 120 | 11 y 8 |
| Uno de cada 10 | 69 de 120 | 65 de 120 | 14 y 13 |
| Uno de cada 5 | 77 de 120 | **11 de 120** | 1 y 26 |
| La mitad | 81 de 120 | **1 de 120** | 0 y 29 |

**Que ayuden al raro no se ve claro en el ensayo.** Lo pregunto porque he vuelto a mirar los datos del 130, y a los 500 ticks le ayudan en 132 mundos y le perjudican en 69. No era una pregunta de aquel experimento, así que la compruebo en mundos nuevos.

## Criterio

**Validez:** hacen falta 240 mundos con alguna partida viva a los 500 ticks de cada tipo. **Control positivo:** el del 130. Sin parásitos, el programa raro gana terreno entre copias suyas con relleno en más de la mitad de las partidas, con p < 0,05. En el ensayo, 20 de 23 mundos.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **Con parásitos,** mundos en que le va mejor siendo uno de cada diez que uno de cada cinco. **Predigo** que la mayoría.
2. **Siendo uno de cada cinco,** mundos en que le va peor con parásitos que sin ellos. **Predigo** que la mayoría.
3. **Siendo uno de cada veinte,** mundos en que le va mejor con parásitos que sin ellos. **Predigo** que la mayoría.

**Potencia:** en la tercera espero un tercio de empates. Con 200 mundos decididos, 97 % si la proporción real es de 65 de cada 100, como en el 130, y 83 % si es de 62. Las otras dos van sobradas si el ensayo no engaña.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | El peligro empieza entre uno de cada diez y uno de cada cinco, y al raro los parásitos le ayudan |
| Sí | Sí | No se ve | El peligro empieza ahí, y no veo que ayuden al raro |
| No se ve | Sí | Cualquiera | Uno de cada cinco ya es demasiado, y no sé dónde empieza |
| Cualquiera | No se ve | Cualquiera | Uno de cada cinco todavía no es demasiado |

**Secundarias, sin umbral:** la tabla de arriba con todos los mundos, cada paso entre dos cantidades, cuántas veces desaparece y lo mismo a los 250, 1.000 y 2.000 ticks.

## Límites conocidos

- **La cifra vale para estos parásitos y este mundo.** Con otros más agresivos el peligro empezaría antes.
- Solo pruebo cinco cantidades. Entre uno de cada diez y uno de cada cinco no miro nada.
- Con uno de cada 40 hay 30 copias al empezar, y desaparecen a menudo por azar.
- Cambia la cantidad de copias y también cuánto lo conocen los 100 parásitos del principio, que salen de los fundadores.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 133001 133300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/133-cuantos-son-demasiados/run.ts
node experiments/133-cuantos-son-demasiados/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 298 mundos; pedía 240. **Control positivo:** el raro sin relleno gana terreno entre sus copias con relleno en 227 de 250 mundos, p = 2e-43.

1. **Con parásitos le va mejor siendo uno de cada diez que uno de cada cinco** en 240 de 247 mundos, p = 9e-62. Predicción cumplida.
2. **Siendo uno de cada cinco, los parásitos le perjudican** en 264 de 268, p = 9e-73. Predicción cumplida.
3. **Siendo uno de cada veinte, le ayudan** en 125 de 209, p = 0,0055. Predicción cumplida, con un efecto pequeño.

| Al empezar es | Gana terreno sin parásitos | Con parásitos | Mundos en que los parásitos le ayudan o le perjudican |
|---|---|---|---|
| Uno de cada 40 | 548 de 1.192 | **677 de 1.192** | 146 y 70 |
| Uno de cada 20 | 654 de 1.192 | **754 de 1.192** | 125 y 84 |
| Uno de cada 10 | 742 de 1.192 | 555 de 1.192 | 64 y 159 |
| Uno de cada 5 | 792 de 1.192 | 107 de 1.192 | 4 y 264 |
| La mitad | 888 de 1.192 | 16 de 1.191 | 0 y 285 |

**El peligro empieza antes de lo que dije.** En la entrada escribí que sería entre uno de cada diez y uno de cada cinco. Ahí está el salto más grande, pero **siendo uno de cada diez los parásitos ya le perjudican**. El cambio de signo está entre uno de cada veinte y uno de cada diez. En el ensayo, uno de cada diez salía empatado. Esa parte es una secundaria, sin umbral fijado, aunque la diferencia es grande (p = 2e-10).

## Conclusión

**Los parásitos dan la vuelta a lo que conviene.** Sin ellos, cuantas más copias, más a menudo crece un programa. Con ellos, ser pocos ayuda y ser muchos hunde. Con estos parásitos, el punto en que se pasa de un lado al otro está entre el 5 y el 10 % del mundo.

**Al raro no solo lo dejan en paz: le ayudan un poco,** quizá porque castigan a los demás. No he comprobado esa causa.

**Lo que no prueba:**

- Que la cifra valga en otros mundos o con otros parásitos.
- Que un raro que crece se detenga solo al llegar a ese punto. Es lo que se esperaría, y habría que seguirlo en el tiempo.
