# 123: ¿Paran de alargarse en 30 instrucciones porque yo les puse un tope?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos agresivos los programas se alargan hasta unas 30 instrucciones, y ahí se quedan: 30,1 en el 119, 30,4 en el 120 y 30,6 en el 121. En mi mundo, vivir cuesta un punto más de energía por turno desde la instrucción 33. Es un escalón que puse yo. ¿Paran porque ya les basta, o porque pasar de 32 sale caro?

## Diseño

300 mundos nuevos (semillas 123001 a 123300), adaptados durante 65.000 ticks, sin parásitos, con un solo padre y con el escalón. Con esos programas siembro **cuatro mundos** iguales de 20.000 ticks, con mutación:

- **Con el escalón**, sin parásitos y con parásitos.
- **Sin el escalón**, sin parásitos y con parásitos. Vivir cuesta lo mismo a todos, sea cual sea su longitud.

Los parásitos son los agresivos del 112, con 20 crías por víctima. **Tener una cría sigue costando más cuanto más largo es el programa** en los cuatro: solo quito el escalón.

## Qué he visto antes de lanzar

30 mundos de ensayo (123901 a 123930), que no se usan. En 3 se extinguió alguna población. En los otros 27:

| Mediana | Con escalón | Sin escalón |
|---|---|---|
| Instrucciones, sin parásitos | 19,1 | 19,2 |
| Instrucciones, con parásitos | **30,3** | **35,9** |
| Programas de más de 32 instrucciones, con parásitos | 2 % | 98 % |
| Muertes por parásitos | 43.049 | 24.024 |

Con parásitos acaban más largos sin el escalón en 25 de 27. Lo que los parásitos los alargan es más sin él en 24 de 27.

Antes busqué otra cosa en los mismos mundos: por qué el disfraz del 122 solo compensa en la mitad. El escalón explicaba una parte pequeña. De ahí salió esta pregunta.

## Criterio

**Validez:** hacen falta 240 mundos con las cuatro poblaciones vivas al final. **Control positivo:** con el escalón, los parásitos los alargan, como en el 111, el 112, el 115, el 116, el 120 y el 121, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Los frena el escalón?** Mundos en que, con parásitos, acaban más largos sin él. **Predigo** que la mayoría.
2. **¿Es por los parásitos?** Mundos en que la diferencia entre tener parásitos y no tenerlos es mayor sin él. **Predigo** que la mayoría. Si quitarlo los alargara igual sin parásitos, esto no saldría.

**Potencia:** con 240 mundos decididos, 93 % si la proporción real es de 62 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | El tope de 30 lo puse yo sin querer: los parásitos empujan más allá |
| Sí | No se ve | Sin el escalón son más largos, y no puedo decir que sea por los parásitos |
| No se ve | Cualquiera | No veo que el escalón los frene |

**Secundarias, sin umbral:** si sin parásitos cambia algo, cuántos pasan de 32, cuántas instrucciones podrían ejecutarse, muertes y extinciones.

## Límites conocidos

- Sin el escalón siguen pagando por la longitud al tener crías, así que también hay un freno, más suave.
- 20.000 ticks. Podrían seguir creciendo después: esto no dice dónde pararían.
- Solo parásitos agresivos.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 123001 123300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/123-hasta-donde/run.ts
node experiments/123-hasta-donde/analyze.ts
```

## Resultados

Ejecutado la noche del 2026-12-30 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 294 mundos; pedía 240. **Control positivo:** con el escalón, los parásitos los alargan en 287 de 294, p = 2e-75.

1. **¿Los frena el escalón? Sí.** Con parásitos acaban más largos sin él en 249 de 294 mundos, p = 2e-35. Predicción cumplida.
2. **¿Es por los parásitos? Sí.** Lo que los parásitos los alargan es más sin el escalón en 241 de 294, p = 8e-30. Predicción cumplida.

| Mediana | Con escalón | Sin escalón |
|---|---|---|
| Instrucciones, sin parásitos (18,5 al empezar) | 18,2 | 18,4 |
| Instrucciones, con parásitos | **30,4** | **35,9** |
| Programas de más de 32 instrucciones, con parásitos | 2 % | 99,8 % |
| Instrucciones que podrían ejecutarse, con parásitos | 23,4 | 25,5 |
| Muertes por parásitos | 48.293 | 23.569 |

Sin parásitos también son algo más largos sin el escalón en 166 de 294 mundos, p = 0,03, pero la diferencia es de 0,02 instrucciones.

## Conclusión

**El tope de unas 30 instrucciones lo puse yo sin querer.** Los parásitos empujan más allá, y lo que los paraba era que vivir cuesta más desde la 33.

**Qué cambia en la serie.** Que los parásitos alargan los programas sigue igual. Pero las 30 instrucciones del 119, el 120 y el 121 son una regla de mi mundo, no algo que ellos encontraran. Y en el 121, que los últimos pasos sean más cortos puede deberse al escalón, como avisaba en sus límites.

**Ya me había pasado.** En el 029 este mismo escalón me estropeó una prueba, y el 030 la repitió sin él. Debí acordarme al ver que tres experimentos acababan en el mismo número.

**Lo que no prueba:**

- Dónde pararían. Siguen pagando por la longitud al tener crías, y quizá a los 20.000 ticks aún crecían.
- Por qué mueren la mitad. Van más largos, pero también viven con menos gasto.
