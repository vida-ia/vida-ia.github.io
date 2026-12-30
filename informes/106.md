# 106: ¿Aparece sola la costumbre de mezclarse?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 103, unos pocos que se mezclan podían extenderse gracias a los parásitos. Pero a esos pocos los puse yo. ¿Qué pasa si al empezar no se mezcla nadie y la costumbre tiene que nacer por mutación, una y otra vez?

## Antecedentes

- El 102, el 103 y el 105, cuyos parásitos uso sin cambios.
- El 076: la costumbre de elegir pareja parecida apareció sola.
- No he buscado trabajos nuevos.

## Diseño

300 mundos nuevos (semillas 106001 a 106300), adaptados durante 65.000 ticks. Después, 1.200 organismos llenan un mundo durante 10.000 ticks, con mutación. **Todos empiezan con un solo padre.**

Cada organismo hereda de su madre la costumbre, mezclarse o no. **Una de cada mil crías nace con la contraria,** en cualquiera de los dos sentidos. Quien se mezcla lo hace en todas sus crías, con otro que también se mezcle. Si es el único, cría solo.

Cada partida se juega de tres maneras, dos veces cada una:

- **Con parásitos:** los del 102, que evolucionan.
- **Solo la marca:** los mismos parásitos, pero la costumbre no hace nada. Se hereda y cambia igual. Mide lo que hacen la suerte y el goteo de cambios.
- **Sin parásitos:** la costumbre funciona, en un mundo sano.

Una partida en la que mueren todos no cuenta. Las tres empiezan con la misma población en las mismas casillas.

**Nuevo en el simulador:** `switchRate`, apagado por defecto y con test.

## Qué he visto antes de lanzar

30 mundos de ensayo (106901 a 106930), que no se usan:

| | Acaba siendo mayoría | Parte media a los 2.000, 5.000 y 10.000 ticks |
|---|---|---|
| Con parásitos | 30 de 60 partidas | 31 %, 38 % y 47 % |
| Solo la marca | 10 de 60 | 7 %, 14 % y 23 % |
| Sin parásitos | 4 de 60 | 4 %, 4 % y 7 % |

**Elegí la medida después de ver el ensayo.** Si comparo la parte media de cada mundo, la costumbre queda por encima de la marca en 18 de 30, que no es claro. Si cuento en cuántas de sus dos partidas acaba siendo mayoría, queda por encima en 17 de 20. Uso la segunda porque una partida suele acabar casi entera de un lado, y la primera convierte en victoria cualquier diferencia mínima entre dos partidas perdidas. La primera saldrá también en los resultados.

La marca sube por sí sola: el goteo empuja hacia la mitad con el tiempo. Por eso no basta con que la costumbre aparezca; tiene que superar a la marca.

## Criterio

**Validez:** hacen falta 240 mundos con resultado en los tres casos. **Control positivo:** se tiene que ver el coste conocido de mezclarse. Sin parásitos, la costumbre acaba siendo mayoría menos veces que la marca, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una. En las dos cuento en cuántas de las dos partidas de un mundo acaba siendo más de la mitad:

1. **¿Más que la suerte?** Mundos en que lo consigue más veces la costumbre que la marca. **Predigo** que la mayoría.
2. **¿Es por los parásitos?** Mundos en que lo consigue más veces con parásitos que sin ellos. **Predigo** que la mayoría.

**Potencia:** con 100 mundos en que haya diferencia y 70 del mismo lado, 97 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Con estos parásitos, tener dos padres aparece solo y se impone más de lo que haría la suerte |
| Sí | No se ve | Aparece, pero no puedo decir que sea por los parásitos |
| No se ve | Sí | Los parásitos le quitan el coste, y a partir de ahí decide la suerte |
| No | Cualquiera | La costumbre se pierde aunque haya parásitos |

**Secundarias, sin umbral:** la parte media de cada mundo contra la de la marca, cómo acaba cada partida, qué parte son a los 2.000 y a los 5.000 ticks y muertes en cada grupo.

## Límites conocidos

- Los mismos del 102: parásitos muy agresivos, con una configuración que elegí entre 12.
- La costumbre es un interruptor que inventé yo, fuera del programa. Lo que aparece solo es su uso, no el mecanismo de mezclar.
- Quien se mezcla lo hace siempre. No puede aparecer un término medio.
- Una de cada mil crías es un goteo alto: aquí nacen muchas, así que la costumbre tiene muchas oportunidades.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 106001 106300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/106-aparecer-sola/run.ts
node experiments/106-aparecer-sola/analyze.ts
```
