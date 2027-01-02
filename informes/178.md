# 178: ¿Se abre paso separarse si empiezan pocos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Si se pierde el 40 % de las crías que se mandan lejos, la costumbre solo se sostiene donde hay parásitos de barrio (177). Pero allí empezaba siendo de la mitad. Una costumbre nueva empieza siendo de pocos, y los que se quedan juntos son entonces casi todos. **¿Puede abrirse paso, a ese precio, si empieza siendo de uno de cada diez?**

## Diseño

200 mundos nuevos (semillas 178001 a 178200), como en el 177: nadie se mezcla nunca, y con los mismos programas adaptados. De los 1.200 que empiezan:

- **120 mandan lejos a sus crías:** nacen en una casilla libre al azar, y se pierde el 40 %.
- **1.080 no:** sus crías nacen junto a la madre.

A cada uno le toca un programa al azar, y las crías tienen la costumbre de su madre. Cuatro partidas de 8.000 ticks **con parásitos de barrio** y cuatro **sin parásitos**.

**La medida** es qué parte de los vivos las manda lejos al final, de media en las cuatro partidas. Empieza en el 10 %. **Las partidas en que no queda nadie cuentan como cero**, igual que en el 177: así no se cae ningún mundo, y va en contra de lo que predigo.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (178901 a 178920), que no se usa. Parte de los vivos que las manda lejos:

| Ticks | 250 | 1.000 | 3.000 | 8.000 |
|---|---|---|---|---|
| Con parásitos | 4 % | 18 % | 21 % | **22 %** |
| Sin parásitos | 3 % | 2 % | 5 % | **5 %** |

Cómo acaban las 80 partidas de cada tipo:

| | No queda nadie | Solo los que las mandan lejos | Solo los otros | Los dos |
|---|---|---|---|---|
| Con parásitos | 32 | 17 | 30 | 1 |
| Sin parásitos | 0 | 4 | 76 | 0 |

Al final casi siempre queda una sola costumbre. La medida cuenta sobre todo en cuántas partidas se queda cada una con el mundo.

## Criterio

**Validez:** hacen falta 180 mundos con población al empezar.

Dos pruebas principales al final de las partidas, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **Con parásitos, ¿se abre paso?** **Predigo** que sí: acaban siendo más del 10 % con el que empezaron.
2. **¿Es por los parásitos?** **Predigo** que sí: son más con parásitos que sin ellos.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo. Si fueran la mitad, alrededor de un 85 % para la primera y más del 99 % para la segunda.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Los parásitos de barrio bastan para que una costumbre cara se abra paso desde pocos |
| Sí | No | Se abre paso, y no veo que sea por los parásitos |
| No | Sí | Los parásitos la ayudan, pero no veo que baste para abrirse paso |
| No | No | No veo que se abra paso desde pocos |

**Sin predicción:** si sin parásitos acaban siendo menos del 10 %, y cuántas partidas se extinguen.

## Límites conocidos

- Uno de cada diez no es uno solo. Una costumbre que aparece por primera vez empieza con más suerte en contra.
- La medida es una media de partidas que acaban casi todas en todo o nada. Abrirse paso aquí quiere decir ganar más veces de las que tocaría por su número, no ganar siempre.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 178001 178200 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/178-separarse-desde-pocos/run.ts
node experiments/178-separarse-desde-pocos/analyze.ts
```
