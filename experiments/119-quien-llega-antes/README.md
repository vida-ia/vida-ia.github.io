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

## Resultados

Ejecutado la tarde del 2026-12-30 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 271 mundos; pedía 240. En los otros 29, alguna partida acabó vacía, y pasa más con los programas frenados (33 partidas de 600, contra 17 o 18 en los demás). **Control positivo:** la costumbre es mayoría más veces pronto que si es solo una marca en 187 de los 208 mundos en que se decide, p = 2e-34.

1. **¿Importa llegar antes? Sí.** Es mayoría más veces si llega pronto que si llega tarde en 118 de 137 mundos, p = 1e-18. En los otros 134 empatan. Predicción cumplida.
2. **¿Es porque los programas ya se han alargado? Sí.** Es mayoría más veces con los programas frenados que sin frenar en 130 de 155, p = 3e-18. Predicción cumplida.

| 542 partidas de cada tipo | Pronto | Tarde | Tarde y frenados | Marca |
|---|---|---|---|---|
| Los que se mezclan acaban siendo mayoría | **350** | **231** | **370** | 84 |
| Instrucciones cuando puede aparecer, mediana | 19,1 | 30,3 | 22,0 | 19,1 |
| Instrucciones 10.000 ticks después, mediana | 26,1 | 30,1 | 25,1 | 30,3 |
| Muertes por parásitos, mediana | 15.899 | 47.470 | 101.325 | 34.728 |

**Llegar tarde perjudica, pero no cierra la puerta.** Aun así, la costumbre es mayoría más veces que una marca en 132 de 165 mundos. El ensayo me había hecho pensar que la diferencia era pequeña.

## Conclusión

**Llegar antes da ventaja.** Si los programas ya se han alargado, a la mezcla le cuesta más imponerse. Si llega igual de tarde pero no han podido alargarse, se impone tantas veces como si llegara pronto, hasta donde puedo ver (42 mundos contra 55).

**Las dos defensas compiten.** El 117 y el 118 mostraron que cada una hace que la otra compense menos cuando una la pongo yo. Aquí aparecen solas, y lo que ya ha pasado en el mundo cambia cuál se impone.

**Lo que no prueba:**

- Que sea solo la longitud. A los frenados los matan más del doble, y más presión también ayuda a la mezcla.
- Qué pasa con más tiempo. La mezcla podría acabar entrando en más mundos.
