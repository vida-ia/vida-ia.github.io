# 119: ¿Gana la defensa que llega antes?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Contra los parásitos sirven dos cosas: mezclarse y alargarse. Cada una hace que la otra deje de compensar (117 y 118), pero ahí una de las dos la ponía yo. Si pueden aparecer solas en el mismo mundo, ¿se impone la que llega antes?

## Diseño

300 mundos nuevos (semillas 119001 a 119300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. Con esos programas empieza un mundo nuevo, con parásitos y mutación. Nadie se mezcla. Como en el 106, una de cada 1.000 crías nace con la costumbre contraria a la de su madre y la hereda a sus hijos. Así aparece la costumbre de mezclarse, siempre con otros que la tienen.

Lo que cambia es **cuándo puede aparecer**, y si antes los programas han podido alargarse:

- **Pronto:** desde el primer día.
- **Tarde:** tras 10.000 ticks con parásitos, en los que los programas pueden crecer.
- **Tarde y frenados:** igual de tarde, pero en esos 10.000 ticks no se añaden ni se quitan instrucciones; solo cambian. Después, todo es igual que en los otros.
- **Una marca:** desde el primer día, pero la costumbre no hace nada. Dice hasta dónde llega por suerte.

En todos miro quién es mayoría 10.000 ticks después de que la costumbre pueda aparecer. Dos partidas de cada tipo por mundo.

## Qué he visto antes de lanzar

En 10 mundos donde las dos podían aparecer solas, la mezcla prendía pronto o los programas se alargaban y casi nunca prendía. Era solo una coincidencia, y por eso este diseño. Después, 30 mundos de ensayo (119901 a 119930), que no se usan. En 2 alguna partida acabó vacía. En los otros 28, con 56 partidas de cada tipo:

| | Pronto | Tarde | Tarde y frenados | Marca |
|---|---|---|---|---|
| Los que se mezclan acaban siendo mayoría | **41** | **19** | **36** | 14 |
| Instrucciones por programa cuando puede aparecer, mediana | 20,8 | 30,1 | 22,0 | 20,8 |
| Muertes por parásitos, mediana | 14.234 | 38.889 | 97.999 | 27.378 |

## Criterio

**Validez:** hacen falta 240 mundos sin ninguna partida vacía al final. **Control positivo:** la costumbre es mayoría más veces si puede aparecer pronto que si es solo una marca, como en el 106, con p < 0,05.

En cada mundo cuento en cuántas de las dos partidas acaba siendo mayoría la costumbre de mezclarse, y comparo dos tipos. Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Importa llegar antes?** Mundos en que es mayoría más veces si llega pronto que si llega tarde. **Predigo** que la mayoría.
2. **¿Es porque los programas ya se han alargado?** Mundos en que es mayoría más veces si llega tarde con los programas frenados que si llega tarde sin frenarlos. **Predigo** que la mayoría.

**Potencia:** en el ensayo se decide el 60 % de los mundos. Con 170 decididos, 94 % si la proporción real es de 65 de cada 100, y 78 % si es de 62.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Gana la que llega antes: si los programas ya se han alargado, a la mezcla le cuesta más imponerse |
| Sí | No se ve | Llegar tarde perjudica a la mezcla, y no puedo decir que sea por la longitud |
| No se ve | Cualquiera | No veo que importe quién llega antes |

**Secundarias, sin umbral:** pronto contra tarde y frenados, tarde contra la marca, y cómo cambia la longitud en cada tipo.

## Límites conocidos

- **Frenar no solo impide alargarse.** A los frenados los parásitos los matan mucho más, y más presión también favorece a la mezcla (110). La segunda prueba no separa las dos cosas.
- "Tarde" también es más tiempo de parásitos aprendiendo. Los frenados comparten eso, así que no explica la segunda.
- Solo miro 10.000 ticks después. Con más tiempo, la mezcla podría acabar entrando igualmente.
- Parásitos muy agresivos, con una configuración que elegí entre 12.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 119001 119300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/119-quien-llega-antes/run.ts
node experiments/119-quien-llega-antes/analyze.ts
```
