# 180: ¿Importa por dónde se empieza?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Cuando la costumbre de mandar lejos a las crías cambia sola, con parásitos de barrio muchas poblaciones acaban arriba del todo y otras abajo del todo (179). Allí se empezaba con todas las costumbres mezcladas. **Si todas las familias empiezan juntas, ¿se quedan juntas? ¿Y si empiezan separadas? ¿O el final no depende de dónde se empiece?**

## Diseño

250 mundos nuevos (semillas 180001 a 180250), como en el 179: nadie se mezcla nunca, hay parásitos de barrio, se pierde el 40 % de las crías que van lejos, y las crías heredan la costumbre de su madre con un cambio de uno arriba o abajo en 1 de cada 10 nacimientos.

La costumbre es cuántas de cada 10 crías se mandan lejos. En cada mundo hay dos partidas, con los mismos programas:

- **Empiezan juntas:** todas las madres mandan lejos a 1 de cada 10.
- **Empiezan separadas:** todas mandan lejos a 9 de cada 10.

Cada partida dura 40.000 ticks, el doble que en el 179.

**La medida** es la costumbre media de los vivos al final.

## Qué he visto antes de lanzar

**Un primer ensayo de 11 mundos** duraba 20.000 ticks. La distancia entre los dos comienzos seguía bajando al acabar, así que lo repetí con el doble de tiempo.

**Un segundo ensayo de 20 mundos** (180901 a 180920), que no se usa:

| Ticks | 1.000 | 8.000 | 20.000 | 40.000 |
|---|---|---|---|---|
| Empiezan juntas | 1,9 | 4,9 | 5,0 | **5,2** |
| Empiezan separadas | 8,0 | 5,9 | 5,9 | **5,8** |

En cuántas partidas acaba la costumbre en cada tramo:

| Crías lejos, de cada 10 | 0 a 2 | 2 a 4 | 4 a 6 | 6 a 8 | 8 a 10 |
|---|---|---|---|---|---|
| Empiezan juntas | 9 | 0 | 0 | 2 | 9 |
| Empiezan separadas | 7 | 1 | 0 | 3 | 9 |

No se extinguió ninguna.

## Criterio

**Validez:** hacen falta 225 mundos con alguien vivo al final en las dos partidas. Contaré las extinciones de cada comienzo, por si se concentran en uno. **Control positivo:** a los 1.000 ticks, quienes empiezan separadas mandan lejos a más crías que quienes empiezan juntas, con p < 0,05.

Dos pruebas principales al final de las partidas:

1. **¿Acaban en el mismo sitio?** Es una prueba de equivalencia. **Predigo** que sí: el intervalo del 95 % de la diferencia entre los dos comienzos cabe entero entre -1,5 y 1,5. Al empezar, la diferencia es de 8.
2. **¿Acaban en los extremos?** **Predigo** que sí. Si cualquier costumbre fuera igual de probable, el 60 % de las partidas acabaría en medio, entre 2 y 8. Predigo que son menos, con p < 0,025, cambiando signos al azar sobre la media de cada mundo.

**Potencia:** la segunda, más del 99 %. La primera, alrededor del 97 % si no hay ninguna diferencia, y del 70 % si fuera de 0,65 como en el ensayo.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Hay dos finales, y cuál toca no depende de dónde se empieza |
| Sí | No | Se olvida el comienzo, y no veo que haya dos finales |
| No | Sí | Hay dos finales, y no puedo decir que el comienzo dé igual |
| No | No | No puedo decir ninguna de las dos cosas |

Si la primera no sale, miraré si la diferencia es distinta de cero antes de decir que el comienzo importa.

## Límites conocidos

- Que dé igual el comienzo no explica qué decide el final.
- Acabar en un extremo no quiere decir quedarse para siempre. Solo miro un momento final.
- Los extremos podrían estar llenos en parte porque la costumbre no puede pasar de ahí.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 180001 180250 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/180-dos-finales/run.ts
node experiments/180-dos-finales/analyze.ts
```
