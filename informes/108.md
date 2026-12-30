# 108: ¿Se mantiene cuando ya se mezclan todos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 106, la costumbre de mezclarse aparecía sola y a veces se imponía gracias a los parásitos. Si ya la tienen todos, ¿aguanta? Puede que no: cuando nadie lleva un programa repetido, los parásitos aprietan menos, y entonces a quien tiene un solo padre podría salirle a cuenta.

## Antecedentes

- El 106, cuyo diseño uso al revés, y el 107, que lo repite.
- No he buscado trabajos nuevos.

## Diseño

300 mundos nuevos (semillas 108001 a 108300), adaptados durante 65.000 ticks. Después, 1.200 organismos llenan un mundo durante 10.000 ticks, con mutación. **Todos empiezan mezclándose.** Cada cría hereda la costumbre de su madre, y una de cada mil nace con la contraria, en cualquiera de los dos sentidos.

Cada partida se juega de tres maneras, dos veces cada una:

- **Con parásitos:** los del 102, que evolucionan.
- **Solo la marca:** los mismos parásitos, pero la costumbre no hace nada y todos tienen un solo padre. Mide lo que hacen la suerte y el goteo de cambios.
- **Sin parásitos:** la costumbre funciona, en un mundo sano.

Una partida en la que mueren todos no cuenta. Las tres empiezan con la misma población en las mismas casillas. El simulador no cambia.

## Qué he visto antes de lanzar

30 mundos de ensayo (108901 a 108930), que no se usan:

| | Siguen siendo mayoría | Parte media a los 2.000, 5.000 y 10.000 ticks |
|---|---|---|
| Con parásitos | 41 de 59 partidas | 85 %, 73 % y 67 % |
| Solo la marca | 49 de 59 | 94 %, 89 % y 80 % |
| Sin parásitos | 3 de 60 | 71 %, 25 % y 6 % |

Por mundos, la costumbre sigue siendo mayoría más veces con parásitos que sin ellos en 23, y menos en ninguno. Contra la marca, más veces en 6 y menos en 11.

## Criterio

**Validez:** hacen falta 240 mundos con resultado en los tres casos. **Control positivo:** se tiene que ver el coste conocido de mezclarse. Sin parásitos, la costumbre sigue siendo mayoría menos veces que la marca, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una. En las dos cuento en cuántas de las dos partidas de un mundo la costumbre acaba siendo más de la mitad:

1. **¿La sostienen los parásitos?** Mundos en que aguanta más veces con parásitos que sin ellos. **Predigo** que la mayoría.
2. **¿Aguanta tan bien como la marca?** Mundos en que aguanta más veces la marca que la costumbre. **Predigo** que la mayoría: los parásitos la sostienen, pero no del todo.

**Potencia:** con 150 mundos en que haya diferencia y 65 de cada 100 del mismo lado, 91 %. En el ensayo la segunda difería en 17 de 30.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | La marca aguanta más | Los parásitos frenan la vuelta a un solo padre, pero no la impiden |
| Sí | No se ve | La sostienen, y no puedo decir que ceda terreno |
| Sí | La costumbre aguanta más | Con parásitos, mezclarse se defiende sola una vez establecida |
| No se ve | Cualquiera | No puedo decir que los parásitos la sostengan |

**Secundarias, sin umbral:** la parte media de cada mundo contra la de la marca, cómo acaba cada partida, qué parte son a los 2.000 y a los 5.000 ticks y muertes por parásito.

## Límites conocidos

- Los mismos del 106: parásitos muy agresivos y un interruptor que inventé yo.
- 10.000 ticks no son para siempre. En el ensayo, la parte media todavía bajaba al final.
- La población de partida se adaptó con un solo padre. Mezclarse de golpe es nuevo para ella, y según el 095 a veces la estropea.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 108001 108300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/108-mantenerse/run.ts
node experiments/108-mantenerse/analyze.ts
```
