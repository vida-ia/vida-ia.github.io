# 111: ¿Los parásitos hacen mejores a los programas?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Los parásitos matan más a quien se parece a los que ya conocen. ¿Qué hacen con los programas a la larga? ¿Los vuelven más largos? ¿Y mejores, o solo distintos?

## Antecedentes

- [Zaman y otros, 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4267771), con otra simulación, Avida: convivir con parásitos llevaba a organismos bastante más complejos.
- El 102 y el 105, de donde vienen estos parásitos.
- El 085: aquí los programas se quedan cortos.

## Diseño

300 mundos nuevos (semillas 111001 a 111300), adaptados durante 65.000 ticks, siempre con un solo padre. Desde ahí, la misma población sigue **tres futuros** de 20.000 ticks, con mutación:

- **Sin parásitos.**
- **Con parásitos:** los del 102, que evolucionan.
- **Muertes a ciegas:** en cada tick muere la misma proporción que con parásitos, pero elegida al azar.

Al final mido cuántas instrucciones tienen los programas y enfrento a las poblaciones, a partes iguales en un mundo lleno durante 3.000 ticks. Cada duelo se juega cuatro veces, cambiando los sitios:

- **En un mundo sano,** sin parásitos ni mutación.
- **En un mundo con parásitos y mutación,** la población que convivió con ellos contra lo que era al separarse los futuros. Los primeros parásitos conocen a las dos por igual.

## Qué he visto antes de lanzar

30 mundos de ensayo (111901 a 111930), que no se usan. Instrucciones, en mediana: 18,5 al separarse, 18,3 sin parásitos, **26,4 con ellos** y 18,5 con muertes a ciegas. Con parásitos son más largos que a ciegas en 26 mundos y más cortos en 4.

| Duelo en un mundo sano | Gana la primera | Pierde |
|---|---|---|
| Con parásitos contra muertes a ciegas | 7 | 23 |
| Con parásitos contra su pasado | 10 | 20 |
| Muertes a ciegas contra su pasado | 23 | 7 |
| Sin parásitos contra su pasado | 24 | 6 |

El duelo con parásitos lo añadí después. Sin mutación, en 2 mundos murieron todos, así que ahí dejé que mutaran. Con ella, en otros 6 mundos ganó siempre la que había convivido con ellos.

## Criterio

**Validez:** hacen falta 240 mundos con las cuatro poblaciones vivas y todos los duelos sanos con resultado. Para la tercera prueba, 200 con resultado en el duelo con parásitos. **Control positivo:** el duelo tiene que ver una mejora conocida. La población adaptada gana a la que había antes del cambio de comida, con p < 0,05.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **¿Los hacen más largos?** Mundos en que los programas acaban con más instrucciones de media con parásitos que con muertes a ciegas. **Predigo** que la mayoría.
2. **¿Son peores en un mundo sano?** Mundos en que la población con parásitos gana a la de muertes a ciegas. **Predigo** que son menos de la mitad.
3. **¿Son mejores donde hay parásitos?** Mundos en que gana a su pasado con parásitos nuevos. **Predigo** que la mayoría.

**Potencia:** con 270 mundos decididos, 93 % si la proporción real es de 62 de cada 100.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Peores | Sí | Los parásitos hacen programas más largos que se defienden mejor y rinden peor sin ellos: se especializan |
| Sí | Peores | No se ve | Más largos y peores. No puedo decir que ganen nada a cambio |
| Sí | Mejores | Cualquiera | Los parásitos empujan a programas más largos y mejores en general |
| No se ve | Cualquiera | Cualquiera | No puedo decir que los alarguen |

**Secundarias, sin umbral:** los demás duelos, cuántos ganan o pierden con claridad (tres cuartos o un cuarto de la población), programas distintos y vivos en cada futuro.

## Límites conocidos

- **Más largo no es más complejo.** No miro qué hacen las instrucciones de más. Pueden ser relleno.
- **Mis parásitos comparan posición por posición.** Añadir una instrucción al principio desplaza todas las demás y los despista. Alargarse puede ser solo un truco contra esa regla.
- Parásitos muy agresivos, con una configuración que elegí entre 12.
- El duelo con parásitos dura poco y empieza con parásitos que conocen a las dos poblaciones.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 111001 111300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/111-que-hacen-los-parasitos/run.ts
node experiments/111-que-hacen-los-parasitos/analyze.ts
```

## Resultados

Ejecutado al mediodía del 2026-12-30 en GitHub Actions. La espera desde el ordenador local se cortó una vez por falta de memoria; los mundos no se vieron afectados. Datos en `results.json`.

**Validez:** se cumple. Cuentan 298 mundos; pedía 240. **Control positivo:** la población adaptada gana a la de antes del cambio en 293 de 298, p = 8e-80.

1. **¿Los hacen más largos? Sí.** Acaban con más instrucciones que con muertes a ciegas en 282 de 298 mundos, p = 5e-64. Predicción cumplida.
2. **¿Son peores en un mundo sano? Sí.** Solo ganan a la de muertes a ciegas en 74 de 298, p = 1e-18. Predicción cumplida.
3. **¿Son mejores donde hay parásitos? Sí.** Ganan a su pasado en 268 de 296, p = 2e-50. Predicción cumplida.

| Mediana | Al separarse | Sin parásitos | Con parásitos | Muertes a ciegas |
|---|---|---|---|---|
| Instrucciones por programa | 18,4 | 18,3 | **27,0** | 18,3 |
| Programas distintos | 206 | 202 | 253 | 197 |
| Muertes de más | | | 24.622 | 25.806 |

**Contra su propio pasado, en un mundo sano:**

| | Gana | Claramente mejor | Claramente peor |
|---|---|---|---|
| Sin parásitos | 237 de 298 | 151 | 7 |
| Con parásitos | 111 de 298 | 102 | 167 |
| Muertes a ciegas | 229 de 298 | 160 | 9 |

## Conclusión

**Los parásitos especializan a los programas.** Los alargan casi a la mitad más, los hacen mejores para vivir entre parásitos y peores para vivir sin ellos. No es por morir más: con las mismas muertes repartidas al azar, ni se alargan ni empeoran.

**No es una mejora general.** En más de la mitad de los mundos, la población acaba claramente peor de lo que era si se le quitan los parásitos.

**Lo que no prueba:**

- Que sean más complejos. No he mirado qué hacen las instrucciones de más.
- Que alargarse sea la defensa. Puede acompañar a otra cosa.
- Que pase con otros parásitos. Los míos comparan posición por posición, y añadir una instrucción los despista.

**Siguiente paso posible:** parásitos que alineen los programas antes de comparar, para los que desplazarse no sirve.
