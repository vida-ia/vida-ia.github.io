# 118: ¿Compensa mezclarse si ya vas disfrazado?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

A quien se mezcla, llevar relleno no le compensa (117). ¿Y al revés? Si todos llevan ya un relleno que los hace distintos, ¿sigue compensando mezclarse?

## Diseño

300 mundos nuevos (semillas 118001 a 118300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. Con esos programas lleno un mundo de dos mitades **idénticas**. Una se mezcla en todos los nacimientos, siempre entre los suyos. La otra tiene un solo padre. Compiten 3.000 ticks, con mutación, y cada partida se juega 4 veces.

Las dos mitades llevan lo mismo:

- **Nada.**
- **Relleno igual:** 12 instrucciones que nunca se ejecutan, las mismas para todos.
- **Relleno propio:** otras 12 en cada programa, como en el 114. Es el disfraz.

Con parásitos, los del 112, juego los tres casos. En un mundo sano, solo nada y relleno propio.

## Qué he visto antes de lanzar

10 mundos de prueba y 30 de ensayo (118901 a 118930), que no se usan. En 2 de los 30, alguna partida acabó vacía. En los otros 28:

| Las dos mitades llevan | Gana la que se mezcla | Muertes por parásitos, mediana |
|---|---|---|
| Nada, con parásitos | **24** | 5.479 |
| Relleno igual, con parásitos | 22 | 1.911 |
| Relleno propio, con parásitos | **10** | 1.392 |
| Nada, en un mundo sano | 0 | |
| Relleno propio, en un mundo sano | 1 | |

A la mitad que se mezcla le va mejor con relleno propio que sin nada en 3 mundos y peor en 24. Frente al relleno igual, mejor en 3 y peor en 23.

## Criterio

**Validez:** hacen falta 240 mundos con resultado en las tres partidas con parásitos. **Control positivo:** sin relleno y con parásitos, mezclarse gana, como en el 102, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Compensa menos mezclarse con disfraz?** Mundos en que, con parásitos, a la mitad que se mezcla le va mejor si todos llevan relleno propio que si no llevan nada. **Predigo** que son menos de la mitad.
2. **¿Es por ser distintos, y no por llevar relleno?** Mundos en que le va mejor si el relleno es propio que si es igual para todos. **Predigo** que son menos de la mitad.

**Potencia:** con 270 mundos decididos, 96 % si la proporción real es de 38 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Menos | Menos | Las dos defensas se estorban en los dos sentidos: si ya eres distinto, mezclarte aporta menos |
| Menos | No se ve | Llevar relleno hace que mezclarse compense menos, y no puedo decir que sea por ser distintos |
| No se ve | Cualquiera | No veo que el disfraz le quite valor a mezclarse |

**Secundarias, sin umbral:** quién gana en cada partida, sobre todo si con disfraz mezclarse sigue ganando en más de la mitad, y las muertes. En un mundo sano, si el relleno hace que mezclarse salga más caro por sí mismo. En el ensayo, no.

## Límites conocidos

- **Con relleno los parásitos matan menos.** Mezclarse puede compensar menos solo porque hay menos de qué protegerse. Eso es parte de la respuesta, no lo separo.
- El relleno lo pongo yo, y todos lo llevan desde el principio.
- Se mezclan en todos los nacimientos o en ninguno.
- Parásitos muy agresivos, con una configuración que elegí entre 12.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 118001 118300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/118-al-reves/run.ts
node experiments/118-al-reves/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-30 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple, con menos margen que otras veces. Cuentan 256 mundos; pedía 240. En los otros 44, alguna partida con parásitos acabó vacía. **Control positivo:** sin relleno y con parásitos, mezclarse gana en 227 de 255, p = 7e-40.

1. **¿Compensa menos mezclarse con disfraz? Sí.** A la mitad que se mezcla le va mejor con relleno propio que sin nada en 17 mundos y peor en 230, p = 7e-49. Predicción cumplida.
2. **¿Es por ser distintos, y no por llevar relleno? Sí.** Le va mejor con relleno propio que con relleno igual en 24 mundos y peor en 219, p = 1e-40. Predicción cumplida.

**Los 44 mundos descartados no cambian la lectura.** Si contara en contra de la predicción cada mundo sin resultado en alguna de las dos partidas comparadas, saldrían 52 de 291 y 62 de 287.

| Las dos mitades llevan | Gana la que se mezcla | Claramente mejor | Claramente peor | Muertes por parásitos, mediana |
|---|---|---|---|---|
| Nada, con parásitos | **227 de 255** | 203 | 13 | 4.380 |
| Relleno igual, con parásitos | 199 de 253 | 174 | 30 | 1.817 |
| Relleno propio, con parásitos | **75 de 252** | 32 | 98 | 1.250 |
| Nada, en un mundo sano | 3 de 256 | 1 | 241 | |
| Relleno propio, en un mundo sano | 9 de 254 | 4 | 222 | |

## Conclusión

**Si ya vas disfrazado, mezclarte deja de compensar.** No solo gana menos: con el relleno propio pierde en la mayoría de los mundos, aunque haya parásitos.

**Las dos defensas se estorban en los dos sentidos.** El 117 mostró que a quien se mezcla el disfraz no le compensa. Aquí, a quien va disfrazado no le compensa mezclarse. Cada una protege de lo mismo y tiene su precio.

**Cuenta sobre todo ser distinto.** Con el mismo relleno para todos, mezclarse sigue ganando casi siempre, aunque también algo menos que sin nada.

**No es que el relleno encarezca mezclarse.** En un mundo sano, la mitad que se mezcla sale algo mejor parada con relleno, no peor.

**Lo que no prueba:** cuál de las dos defensas acabaría ganando si aparecieran solas y a la vez. Aquí el disfraz lo pongo yo, y lo llevan todos desde el principio.
