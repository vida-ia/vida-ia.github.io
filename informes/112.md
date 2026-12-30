# 112: ¿Alargarse es solo un truco para despistar al parásito?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 111, los programas que convivían con parásitos se alargaban. Aquellos parásitos comparaban posición por posición: una instrucción nueva al principio desplazaba todas las demás y el parásito dejaba de reconocerlas. ¿Se alargan solo por eso?

## Diseño

300 mundos nuevos (semillas 112001 a 112300), adaptados durante 65.000 ticks, siempre con un solo padre. Desde ahí, la misma población sigue **tres futuros** de 20.000 ticks, con mutación:

- **Parásitos que comparan por posición:** los del 111.
- **Parásitos que alinean:** cuentan cuántas instrucciones hay que cambiar, añadir o quitar para pasar de un programa al otro. Una instrucción nueva al principio es una sola diferencia, no muchas. En lo demás son iguales a los otros.
- **Muertes a ciegas:** en cada tick muere la misma proporción que con los parásitos que alinean, pero elegida al azar.

Al final mido cuántas instrucciones tienen los programas. También enfrento a las poblaciones en un mundo sano, sin parásitos ni mutación, como en el 111.

## Qué he visto antes de lanzar

Sospechaba que era un truco. Los primeros 8 mundos con parásitos que alinean me llevaron la contraria, así que **la predicción va en contra de mi sospecha inicial y a favor de lo visto**.

30 mundos de ensayo (112901 a 112930), que no se usan:

| Mediana | Al separarse | Por posición | Alinean | Muertes a ciegas |
|---|---|---|---|---|
| Instrucciones por programa | 18,1 | 27,7 | **30,6** | 18,1 |
| Muertes de más | | 22.006 | 50.521 | 51.490 |

Con los que alinean son más largos que con muertes a ciegas en 30 de 30 mundos, y más que con los que comparan por posición en 27 de 30.

## Criterio

**Validez:** hacen falta 240 mundos con las cuatro poblaciones vivas y todos los duelos con resultado. **Control positivo:** la población adaptada gana a la que había antes del cambio de comida, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Se alargan aunque desplazarse no sirva?** Mundos en que los programas acaban más largos con parásitos que alinean que con muertes a ciegas. **Predigo** que la mayoría.
2. **¿Se alargan más o menos que con los que comparan por posición?** Mundos en que acaban más largos con los que alinean. **Predigo** que la mayoría.

**Potencia:** con 270 mundos decididos, 96 % si la proporción real es de 62 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Más | No es solo el truco de desplazarse. Quitarlo no los acorta |
| Sí | Menos | El truco explica una parte |
| Sí | No se ve | No es solo el truco. No sé si ayuda algo |
| No se ve | Cualquiera | No puedo descartar que sea el truco |

**Secundarias, sin umbral:** duelos en un mundo sano de la población con parásitos que alinean contra su pasado, contra la de muertes a ciegas y contra la de los que comparan por posición; programas distintos y vivos en cada futuro.

## Límites conocidos

- **Los que alinean matan más del doble.** Si alargan más, puede ser por apretar más, no por alinear. La primera prueba no tiene ese problema, porque las muertes a ciegas van a su ritmo.
- **Añadir instrucciones sigue contando como diferencia.** Esto descarta el truco de desplazar las demás, no que alargarse sea una forma más de alejarse del parásito.
- No miro qué hacen las instrucciones de más. Más largo no es más complejo.
- Parásitos muy agresivos, con una configuración que elegí entre 12.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 112001 112300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/112-es-solo-un-truco/run.ts
node experiments/112-es-solo-un-truco/analyze.ts
```

## Resultados

Ejecutado al mediodía del 2026-12-30 en GitHub Actions. Datos en `results.json`.

**Un error mío:** el análisis que publiqué llamaba segunda prueba principal al duelo contra las muertes a ciegas, y no a la que dice este prerregistro. Vale lo escrito aquí. Las dos cuentas ya las hacía aquel análisis, así que después de ver los datos solo he cambiado cuál va como principal.

**Validez:** se cumple. Cuentan 298 mundos; pedía 240. **Control positivo:** la población adaptada gana a la de antes del cambio en 290 de 298, p = 6e-75.

1. **¿Se alargan aunque desplazarse no sirva? Sí.** Acaban más largos que con muertes a ciegas en 284 de 298 mundos, p = 2e-66. Predicción cumplida.
2. **¿Más o menos que con los que comparan por posición? Más.** En 243 de 298, p = 2e-29. Predicción cumplida.

| Mediana | Al separarse | Por posición | Alinean | Muertes a ciegas |
|---|---|---|---|---|
| Instrucciones por programa | 18,7 | 27,4 | **30,4** | 18,5 |
| Programas distintos | 206 | 254 | 258 | 191 |
| Muertes de más | | 24.280 | 48.868 | 54.607 |

**La población con parásitos que alinean, en un mundo sano:**

| Contra | Gana |
|---|---|
| Su propio pasado | 82 de 298 |
| La de muertes a ciegas | 57 de 298 |
| La de parásitos que comparan por posición | 90 de 298 |

## Conclusión

**Alargarse no es solo un truco para desplazar las instrucciones.** Con parásitos a los que eso no despista, los programas se alargan igual, e incluso algo más.

**Lo que no prueba:**

- Que alinear los alargue más. Esos parásitos también matan el doble, y puede ser por eso.
- Para qué sirven las instrucciones de más. Cada una sigue contando como una diferencia, así que alargarse puede ser una forma más de alejarse del parásito.

**Siguiente paso:** ver si el daño en un mundo sano tiene vuelta atrás, y cuánto se debe a que ser largo se paga.
