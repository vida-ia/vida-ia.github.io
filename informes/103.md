# 103: ¿Se extienden si empiezan siendo pocos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 102, con parásitos que evolucionan, mezclarse compensaba. Pero los que se mezclan ya eran la mitad. Si empiezan siendo uno de cada veinte, ¿se extienden?

No es lo mismo. Solo se mezclan entre ellos, así que con pocos hay menos variedad que combinar y es más fácil desaparecer por mala suerte. A su favor, un parásito encuentra antes a los otros, que son muchos más.

## Antecedentes

- El 102, del que sale la pregunta y cuyos parásitos uso sin cambios.
- No he buscado trabajos nuevos.

## Diseño

300 mundos nuevos (semillas 103001 a 103300), adaptados durante 65.000 ticks. Después, 1.200 organismos llenan un mundo durante 10.000 ticks, con mutación. **60 son los pocos** y el resto tiene siempre un solo padre. Los pocos llevan programas copiados de otros 60, así que no empiezan ni mejor ni peor.

Cada partida se juega de tres maneras, dos veces cada una:

- **Se mezclan:** cada cría de los pocos se mezcla con otro de los pocos. Hay parásitos que evolucionan.
- **Solo la marca:** los pocos no se mezclan. No se distinguen en nada del resto, salvo en que los cuento. Mismos parásitos. Mide lo que hace la suerte.
- **Sin parásitos:** los pocos se mezclan en un mundo sano.

Una partida en la que mueren todos no cuenta. Los tres casos empiezan con la misma población en las mismas casillas.

## Qué he visto antes de lanzar

30 mundos de ensayo (103901 a 103930), que no se usan. Una partida acaba casi siempre con un solo grupo:

| | Partidas | Los pocos acaban solos | Los pocos desaparecen |
|---|---|---|---|
| Se mezclan | 59 | 18 | 41 |
| Solo la marca | 56 | 2 | 54 |
| Sin parásitos | 60 | 0 | 60 |

Por mundos, a los pocos les va mejor mezclándose que con la marca en 11, y peor en ninguno. Se imponen en alguna de las dos partidas en 12 de 29.

## Criterio

**Validez:** hacen falta 240 mundos con resultado en los tres casos. **Control positivo:** sin parásitos, los pocos acaban siendo menos que al empezar en al menos 9 de cada 10 mundos.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, umbral p < 0,025 cada una:

1. **¿Se extienden más de lo que haría la suerte?** Mundos en que los pocos acaban con más parte de la población mezclándose que con solo la marca, sin los empates. **Predigo** que la mayoría.
2. **¿Es lo habitual?** Mundos en que los que se mezclan acaban siendo más de la mitad en alguna de sus dos partidas. **Predigo** que son menos de la mitad de los mundos.

**Potencia:** la primera, con 60 mundos en que haya diferencia y tres de cada cuatro del mismo lado, 95 %. La segunda, con 290 mundos, 87 % si pasa en 40 de cada 100, como en el ensayo.

| 1 | 2 | Lectura |
|---|---|---|
| Más | Menos de la mitad | Tener dos padres puede extenderse desde pocos, pero lo más probable es que se pierda |
| Más | Más de la mitad | Se extiende casi siempre que lo intenta |
| Más | No se ve | Se extiende más que por suerte, y no sé si es lo habitual |
| No se ve | Cualquiera | No puedo decir que se extienda |
| Menos | Cualquiera | Le conviene ser muchos: siendo pocos le va peor que a la suerte |

**Secundarias, sin umbral:** cómo acaba cada partida, qué parte son a los 2.000 y a los 5.000 ticks y muertes por parásito en cada grupo.

## Límites conocidos

- Los mismos del 102: parásitos muy agresivos, con una configuración que elegí entre 12.
- Los pocos solo pueden mezclarse entre ellos. No he probado que se mezclen con cualquiera.
- Los que se mezclan los pongo yo. No es que la costumbre aparezca sola por mutación.
- Empiezan siendo 60, no uno.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 103001 103300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/103-empezar-siendo-pocos/run.ts
node experiments/103-empezar-siendo-pocos/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-30 en GitHub Actions, sin paradas. Antes, el ensayo local se paró una vez por falta de memoria y se reanudó; no afecta a estos datos. Están en `results.json`.

**Validez:** se cumple. Cuentan 295 mundos; pedía 240. **Control positivo:** sin parásitos, los pocos acaban siendo menos que al empezar en 293 de 295.

1. **¿Se extienden más de lo que haría la suerte? Sí.** Les va mejor mezclándose que con solo la marca en 113 de 140 mundos, p = 1e-13. En los otros 155 da igual, casi siempre porque desaparecen de las dos maneras. Predicción cumplida.
2. **¿Es lo habitual? No.** Acaban siendo más de la mitad, en alguna de sus dos partidas, en 111 de 295 mundos, p = 3e-5. Predicción cumplida.

| | Partidas | Los pocos acaban siendo mayoría | Desaparecen | Parte media al final |
|---|---|---|---|---|
| Se mezclan | 590 | 157 | 428 | 26 % |
| Solo la marca | 583 | 26 | 543 | 4 % |
| Sin parásitos | 600 | 1 | 597 | 0,2 % |

Empiezan siendo el 5 %. La marca se queda en el 4 %, que es lo que se espera de la suerte.

## Conclusión

**Con parásitos que evolucionan, tener dos padres puede extenderse desde uno de cada veinte.** Se impone en 157 de 590 partidas, unas seis veces más que por suerte. Aun así, lo más probable es que desaparezca. Sin parásitos, desaparece casi siempre.

**Lo que no prueba:**

- Que la costumbre aparezca sola. A los que se mezclan los puse yo, y eran 60.
- Que pase con parásitos menos agresivos, o que tengan que acertar la llave a ciegas en vez de copiarla.
- Por qué se pierde en la mayoría de las partidas. No he separado la mala suerte del principio de lo que cuesta mezclarse.

**Siguiente paso posible:** parásitos que no copien a su víctima, sino que muten a ciegas como ella.
