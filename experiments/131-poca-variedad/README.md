# 131: ¿Compensa más mezclarse cuando hay poca variedad?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mezclarse con otro padre protege de los parásitos porque da hijos distintos. Y ser raro protege (129 y 130). De ahí salen dos ideas contrarias:

- **Con poca variedad mezclarse sirve menos,** porque hay menos que mezclar.
- **Con poca variedad mezclarse sirve más,** porque cada programa tiene muchas copias y salirse de lo común urge más.

## Diseño

300 mundos nuevos (semillas 131001 a 131300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. De cada uno saco al azar **10 programas distintos** y, aparte, **40**. Con cada grupo lleno un mundo de 1.200 fundadores. Cada programa empieza con más o menos el mismo número de copias: una de cada 10 o una de cada 40.

En cada mundo compiten **dos mitades con los mismos programas**. Una se mezcla en todos los nacimientos, siempre dentro de su mitad, y la otra no se mezcla nunca.

Partidas de 3.000 ticks, cuatro de cada tipo, con mutación y sin el escalón en lo que cuesta vivir: **sin parásitos**, con parásitos de **8 crías** por víctima y con los **agresivos** (20).

**La medida:** qué parte de los vivos es de la mitad que se mezcla a los 500 ticks, de media en las partidas donde queda alguien.

## Qué he visto antes de lanzar

**Esperaba lo contrario.** Mi idea era la primera, y la dejé escrita en el diario. Empecé con copias de un solo programa, y con parásitos casi todas las partidas acababan vacías (42 de 48 en 4 mundos). Pasé a 10 y 40 programas, y en 8 mundos (131931 a 131938) ya salía al revés.

**El ensayo:** 30 mundos (131901 a 131930), que no se usan. A los 500 ticks:

| Parte de los vivos que se mezcla (mediana) | Sin parásitos | 8 crías | Agresivos |
|---|---|---|---|
| Con 10 programas | 15 % | **77 %** | 89 % |
| Con 40 programas | 17 % | **40 %** | 70 % |
| Mundos en que les va mejor con 10 que con 40 | 15 de 30 | **28 de 30** | 23 de 28 |

La predicción sale de este ensayo, no de mi idea de partida.

## Criterio

**Validez:** hacen falta 240 mundos con alguna partida viva a los 500 ticks con 10 y con 40 programas, sin parásitos y con los de 8 crías. **Control positivo:** la medida nota algo que ya conozco. Con la población entera y parásitos agresivos, los que se mezclan son más de la mitad de los vivos en la mayoría de los mundos, con p < 0,05. En el ensayo, 22 de 30.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **Con parásitos de 8 crías,** mundos en que a los que se mezclan les va mejor con 10 programas que con 40. **Predigo** que la mayoría.
2. **¿Es por los parásitos?** Mundos en que esa diferencia es mayor con parásitos que sin ellos. **Predigo** que la mayoría. En el ensayo, 27 de 30.

**Potencia:** con 240 mundos, 93 % en cada una si la proporción real es de 62 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Sí, mejor con 10 | Sí | Los parásitos hacen que mezclarse compense más cuando hay poca variedad |
| Sí, mejor con 10 | No se ve | Compensa más con poca variedad, y no puedo decir que sea por los parásitos |
| Sí, mejor con 40 | Cualquiera | Mi idea de partida era la buena, y el ensayo engañó |
| No se ve | Cualquiera | No veo que la variedad cambie lo que compensa mezclarse |

**Secundarias, sin umbral:** lo mismo con los agresivos, a los 250, 1.000 y 3.000 ticks, y comparando con la población entera.

## Límites conocidos

- **Cambian dos cosas a la vez:** cuántos programas hay y cuántas copias tiene cada uno. No puedo separarlas, porque el mundo tiene el mismo tamaño.
- Los 100 parásitos del principio salen de los fundadores. Con 10 programas los conocen casi todos desde el primer tick.
- **La población entera no es un tercer escalón limpio.** Ahí cada programa tiene las copias que tenía en su mundo, y en los otros dos grupos no.
- Sin parásitos, los que se mezclan quedan tan abajo que una diferencia entre 10 y 40 programas se notaría menos. Eso puede favorecer a la segunda prueba.
- Con los agresivos y 10 programas, parte de las partidas acaba vacía.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 131001 131300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/131-poca-variedad/run.ts
node experiments/131-poca-variedad/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 299 mundos; pedía 240. **Control positivo:** con la población entera y parásitos agresivos, los que se mezclan son más de la mitad de los vivos en 201 de 298, p = 2e-9.

1. **¿Compensa más con poca variedad? Sí.** Con parásitos de 8 crías, a los que se mezclan les va mejor con 10 programas que con 40 en 267 de 299 mundos, p = 3e-47. Predicción cumplida.
2. **¿Es por los parásitos? Sí.** La diferencia es mayor que sin ellos en 265 de 299, p = 2e-45. Predicción cumplida.

| A los 500 ticks | Sin parásitos | 8 crías | Agresivos |
|---|---|---|---|
| Parte de los vivos que se mezcla, con 10 programas (mediana) | 18 % | **77 %** | 94 % |
| Con 40 programas | 19 % | **40 %** | 72 % |
| Mundos en que les va mejor con 10 que con 40 | 178 de 299 | **267 de 299** | 241 de 286 |

**Se nota sobre todo al principio.** Con 8 crías, los que se mezclan son mayoría con 10 programas en 219 de 299 mundos a los 500 ticks, y con 40 en 98. A los 3.000 ticks son 205 y 181.

Sin parásitos también les va algo mejor con 10 programas, en 178 de 299, pero pierden igual: son mayoría en 7.

Con los agresivos y 10 programas, 182 de las 1.196 partidas ya estaban vacías a los 500 ticks. Con 40, 10.

## Conclusión

**Con parásitos, mezclarse compensa más cuando hay poca variedad.** Al revés de lo que pensaba al empezar. Encaja con el 130: con pocos programas distintos, todos son comunes, y ser común es lo que mata. Mezclarse es una forma rápida de dejar de serlo.

**Lo que no prueba:**

- Que la causa sea esa. Con 10 programas hay menos variedad y también más copias de cada uno, y aquí van juntas.
- Que cuanta menos variedad, mejor. Con copias de un solo programa casi todas las partidas del ensayo acabaron vacías.
- Que dure. La diferencia se reduce con el tiempo.
