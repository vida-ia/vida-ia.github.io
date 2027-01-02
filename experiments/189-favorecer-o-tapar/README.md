# 189: ¿Favorecen separarse, o solo tapan lo que cuesta?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Cuando la costumbre de mandar lejos a las crías cambia sola, los parásitos que caen en cualquier parte la suben de 2,0 a 4,4 de cada 10, y no es por las muertes (188). Pero las poblaciones acababan repartidas entre todos los tramos, casi como si la costumbre diera igual. **¿Esos parásitos hacen que separarse convenga, o solo que se note menos lo que cuesta?**

Si la favorecieran, quien se separa ganaría sitio. Si solo la tapan, lo seguiría perdiendo, pero menos.

## Diseño

200 mundos nuevos (semillas 189001 a 189200), como en el 177: nadie se mezcla nunca y los programas no pueden alargarse. **Dos mitades idénticas** comparten mundo. Las crías de una nacen en una casilla libre al azar y se pierde el 40 %; las de la otra nacen junto a la madre. Las crías tienen la costumbre de su madre, sin cambios.

Dos partidas de 3.000 ticks de cada tipo:

- **Parásitos de barrio:** se mueven una casilla como mucho en cada tick.
- **Parásitos de cualquier parte:** caen en una casilla al azar en cada tick.
- **Sin parásitos.**

**La medida** es qué parte de los vivos es de la mitad que las manda lejos, a los 1.000 ticks, de media en las dos partidas. Empieza en la mitad. Las partidas en que no queda nadie cuentan en contra de lo que predigo.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (189901 a 189920), que no se usa. Parte de los vivos que las manda lejos:

| Ticks | 250 | 500 | 1.000 | 3.000 |
|---|---|---|---|---|
| De barrio | 21 % | 37 % | **47 %** | 52 % |
| De cualquier parte | 19 % | 23 % | **24 %** | 27 % |
| Sin parásitos | 15 % | 12 % | **12 %** | 13 % |

A los 1.000 ticks se habían extinguido 4 de las 40 partidas con parásitos de barrio y ninguna de las otras.

## Criterio

**Validez:** hacen falta 180 mundos con población al empezar. **Control positivo:** con parásitos de barrio, los que se separan son más que sin parásitos, con p < 0,05.

Dos pruebas principales a los 1.000 ticks, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **Con parásitos de cualquier parte, ¿pierden menos sitio que sin parásitos?** **Predigo** que sí: son una parte mayor.
2. **¿Lo siguen perdiendo?** **Predigo** que sí: son menos de la mitad.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo. Si fueran la mitad, alrededor de un 80 % para la primera y más del 99 % para la segunda.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | No lo favorecen: tapan en parte lo que cuesta |
| Sí | No | Puede que lo favorezcan, o que lo tapen del todo |
| No | Sí | En competencia directa no veo que lo ayuden |
| No | No | Contradictorio: habría que revisar |

**Sin predicción:** los parásitos de barrio contra la mitad y contra los de cualquier parte.

## Límites conocidos

- Aquí la costumbre es todo o nada, y en el 188 cambiaba poco a poco.
- Que pierdan menos no dice por qué. Podría ser que cada vez gane la familia que esquiva a los parásitos, se separe o no, o que separarse ayude algo pero no lo bastante para pagar su precio.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 189001 189200 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/189-favorecer-o-tapar/run.ts
node experiments/189-favorecer-o-tapar/analyze.ts
```
