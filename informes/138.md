# 138: ¿Conviene evitar a los parientes?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 137, con parásitos, no convenía elegir ni a la pareja más parecida ni a la más distinta. Eran los dos extremos. ¿Y un término medio, rechazar solo a los casi iguales? Muchos animales lo hacen con sus parientes.

## Diseño

300 mundos nuevos (semillas 138001 a 138300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. Con los programas de cada uno, **dos mitades idénticas** comparten mundo. Las dos mezclan una de cada diez crías con cualquiera. Cambia con quién se queda la madre:

- **A ciegas:** con el primero que conoce.
- **Evitando parientes:** con el primero que tenga menos de tres cuartas partes de sus instrucciones iguales a las suyas. Si entre diez no hay ninguno, con el primero.

Partidas de 3.000 ticks, ocho de cada tipo, con mutación y sin el escalón en lo que cuesta vivir: **sin parásitos**, con parásitos de **8 crías** por víctima y con los **agresivos** (20).

**La medida:** qué parte de los vivos es de la mitad que evita parientes a los 1.000 ticks, de media en las partidas donde queda alguien. Gana si pasa de la mitad.

## Qué he visto antes de lanzar

Un prototipo de 8 mundos (138931 a 138938), donde también probé a mezclar todas las crías y no se veía nada. Y **un ensayo de 30** (138901 a 138930), que no se usan. A los 1.000 ticks:

| | Sin parásitos | 8 crías | Agresivos |
|---|---|---|---|
| Mundos en que gana evitar parientes | 11 de 30 | **22 de 30** | 17 de 30 |
| Parte de los vivos (mediana) | 48,3 % | **52,9 %** | 52,2 % |

**Es un efecto pequeño,** mucho menor que los del 136 y el 137. Puede que en 300 mundos se quede en nada.

## Criterio

**Validez:** hacen falta 240 mundos con alguna partida viva a los 1.000 ticks, sin parásitos y con los de 8 crías. **Control positivo:** repetir el 137. Sin parásitos, quedarse con el más parecido de diez gana a no elegir en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **Con 8 crías, evitar parientes contra a ciegas.** **Predigo** que evitar parientes gana en la mayoría.
2. **¿Es por los parásitos?** Mundos en que a evitar parientes le va mejor con parásitos que sin ellos. **Predigo** que la mayoría. En el ensayo, 23 de 30.

**Potencia:** con 290 mundos decididos, 97 % si la proporción real es de 62 de cada 100, 87 % si es de 60 y 67 % si es de 58. Un efecto menor que ese se me puede escapar, y no verlo no querrá decir que no exista.

| 1 | 2 | Lectura |
|---|---|---|
| Gana | Sí | Con parásitos conviene evitar a los parientes |
| Gana | No se ve | Conviene, y no puedo decir que sea por los parásitos |
| No se ve | Sí | Los parásitos lo favorecen, y no veo que llegue a compensar |
| No se ve | No se ve | No veo que evitar parientes cambie nada |
| Pierde | Cualquiera | No conviene evitarlos |

**Secundarias, sin umbral:** lo mismo con los agresivos y a los 250, 500 y 3.000 ticks.

## Límites conocidos

- **El corte en tres cuartas partes lo elegí yo,** sin probar otros.
- Con parásitos, los programas se van haciendo distintos y cada vez hay menos parientes que evitar. Eso achica el efecto con el tiempo.
- «Pariente» es aquí parecerse, no compartir madre.
- Las dos mitades eligen pareja en todo el mundo, también en la otra mitad.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 138001 138300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/138-evitar-parientes/run.ts
node experiments/138-evitar-parientes/analyze.ts
```

## Resultados

Ejecutado la mañana del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 240. **Control positivo:** se repite el 137. Sin parásitos, quedarse con el más parecido gana en 232 de 300, p = 4e-22.

1. **Con 8 crías, evitar parientes contra a ciegas:** gana en 177 de 300 mundos, p = 0,002. Predicción cumplida, con un efecto pequeño.
2. **¿Es por los parásitos? Sí.** Le va mejor con ellos que sin ellos en 204 de 300, p = 4e-10. Predicción cumplida.

| A los 1.000 ticks | Sin parásitos | 8 crías | Agresivos |
|---|---|---|---|
| Mundos en que gana evitar parientes | 108 de 300 | **177 de 300** | 191 de 300 |
| Parte de los vivos (mediana) | 48,0 % | **51,6 %** | 52,2 % |

**La ventaja es pequeña y no crece con claridad.** A los 3.000 ticks gana en 167 de 300. Sin parásitos, evitar parientes sale mal, en 108 de 300.

## Conclusión

**Con parásitos conviene evitar a los parientes, pero por poco.** Es la primera forma de elegir pareja que gana a no elegir cuando hay parásitos: ni la más parecida ni la más distinta lo hacían (137).

**En un mundo sano es al revés.** Ahí conviene quien se te parece, y evitarlo cuesta algo.

**Lo que no prueba:**

- Que la costumbre de evitar parientes se extendiera sola. Con una ventaja tan pequeña podría perderse por azar.
- Que tres cuartas partes sea el mejor corte. No probé otros.
