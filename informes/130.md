# 130: ¿Protege ser raro en una población variada?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 129, ser raro protegía en todos los mundos. Pero el común eran 1.080 copias idénticas, el peor caso posible para él. En una población normal hay cientos de programas distintos. ¿Le sigue yendo mejor a un programa siendo raro que siendo común?

## Diseño

300 mundos nuevos (semillas 130001 a 130300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. De cada uno cojo **un programa**: el más repetido de los que pueden vivir solos. Lo pongo en un mundo lleno con los demás programas de su población que se diferencian de él en más de 9 instrucciones, en dos papeles:

- **Raro:** una de cada veinte es copia suya.
- **Común:** la mitad son copias suyas.

Partidas de 2.000 ticks, cuatro de cada tipo, con mutación y sin el escalón en lo que cuesta vivir: **sin parásitos**, con los **intermedios** (3 crías por víctima) y con los **agresivos** (20).

**La medida:** en cuántas partidas tiene a los 500 ticks más parte del mundo que al empezar. Desaparecer cuenta igual en los dos papeles. Resto las del papel común a las del raro. Las partidas donde no queda nadie no cuentan.

## Qué he visto antes de lanzar

**Un prototipo que no valía.** El programa más repetido del primer mundo era estéril: aparecía mucho y desaparecía siempre. Y la medida del 129, en logaritmos, favorecía al raro, porque desaparecer desde menos resta menos. De ahí que ahora tenga que poder vivir solo, y que cuente partidas. Repasé el 129 contando así: el raro gana en los dos papeles en 295 de 297 mundos.

**El bueno:** 30 mundos (130901 a 130930), que no se usan. En 1 faltó alguna partida. En los otros 29, partidas en que el programa gana terreno a los 500 ticks:

| | Sin parásitos | Intermedios | Agresivos |
|---|---|---|---|
| Siendo raro | 69 de 116 | **79 de 116** | 41 de 116 |
| Siendo común | 87 de 116 | **1 de 115** | 0 de 115 |
| Mundos en que le va mejor siendo raro | 3 de 18 | **29 de 29** | **24 de 24** |

**Al raro los parásitos no lo hacen crecer más que en un mundo sano.** Lo que cambia es que al común lo destruyen.

## Criterio

**Validez:** hacen falta 240 mundos con alguna partida viva a los 500 ticks de cada tipo. **Control positivo:** la medida nota una ventaja que ya conozco. Sin parásitos, el programa raro gana terreno entre copias suyas con relleno en más de la mitad de las partidas, con p < 0,05. En el ensayo, 25 de 26 mundos.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **Con parásitos intermedios,** mundos en que le va mejor siendo raro que siendo común. **Predigo** que la mayoría.
2. **Con los agresivos,** lo mismo. **Predigo** que la mayoría.
3. **¿Es por los parásitos?** Mundos en que ser raro le ayuda más con los intermedios que sin parásitos. **Predigo** que la mayoría.

**Potencia:** con los agresivos espero un 20 % de empates. Con 190 mundos decididos, 83 % si la proporción real es de 62 de cada 100 y 97 % si es de 65.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | Ser raro protege también en una población variada |
| Sí | No se ve | Sí | Protege si los parásitos no aprietan demasiado |
| Sí | Cualquiera | No se ve | Le va mejor siendo raro, y no puedo decir que sea por los parásitos |
| No se ve | Cualquiera | Cualquiera | No veo que lo del 129 valga en una población variada |

**Secundarias, sin umbral:** lo mismo sin parásitos, cuántas veces desaparece y cuántas copias quedan a los 250, 500, 1.000 y 2.000 ticks.

## Límites conocidos

- **La mitad del mundo con copias idénticas sigue siendo mucho.** En las poblaciones de partida, el programa elegido es más o menos uno de cada dieciséis.
- Un solo programa por mundo, y de los que mejor se multiplican.
- Ser raro y no tener parientes cerca van juntos: los demás son todos muy distintos de él.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 130001 130300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/130-raro-entre-muchos/run.ts
node experiments/130-raro-entre-muchos/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 290 mundos; pedía 240. En 1 de los descartados no encontré un programa que pudiera vivir solo. **Control positivo:** sin parásitos, el raro sin relleno gana terreno entre sus copias con relleno en 227 de 242 mundos, p = 9e-50.

1. **Con parásitos intermedios** le va mejor siendo raro que siendo común en los 270 mundos que se deciden, p = 1e-81. Predicción cumplida.
2. **Con los agresivos,** en los 208 que se deciden, p = 5e-63. En los otros 82 empatan. Predicción cumplida.
3. **¿Es por los parásitos? Sí.** Ser raro le ayuda más con los intermedios que sin ellos en 271 de 277, p = 5e-72. Predicción cumplida.

| Partidas en que gana terreno a los 500 ticks | Sin parásitos | Intermedios | Agresivos |
|---|---|---|---|
| Siendo raro | 608 de 1.160 | **727 de 1.159** | 362 de 1.137 |
| Siendo común | 842 de 1.160 | **11 de 1.154** | 3 de 1.131 |

Sin parásitos es al revés: le va mejor siendo común en 170 de los 207 mundos que se deciden. Ahí un grupo pequeño desaparece a veces por azar.

## Conclusión

**Ser raro protege también en una población variada.** Es el mismo programa, en el mismo mundo y con los mismos vecinos. Solo cambia cuántas copias hay.

**Más que ayudar al raro, los parásitos destruyen al común.** El raro va algo mejor con intermedios que en un mundo sano, y con los agresivos va peor. Pero siendo común casi nunca aguanta.

**Lo que no prueba:**

- A partir de cuántas copias empieza el peligro. Solo miré una de cada veinte y la mitad.
- Que ser raro proteja si los vecinos se le parecen. Aquí eran todos muy distintos de él.
- Que un raro que crece caiga después. En algunas partidas del ensayo parecía que sí, y no lo he contado aparte.
