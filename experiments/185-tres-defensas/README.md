# 185: Con tres defensas a mano, ¿cuál usan?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Contra los parásitos de barrio, si pueden elegir entre separar a la familia y alargar el programa, se defienden sobre todo alargándose (184). Falta la tercera defensa, la que empezó esta serie: mezclarse con otro al criar. **Si las tres pueden cambiar solas a la vez, ¿cuál usan?**

## Diseño

300 mundos nuevos (semillas 185001 a 185300), como en el 184: los programas pueden ganar o perder instrucciones, cada una encarece criar, y se pierde el 40 % de las crías que van lejos. Los mismos programas juegan tres partidas de 20.000 ticks:

- **Con mezcla:** con parásitos. Cada madre mezcla una parte de sus crías, de 0 a 10 de cada 10, con cualquiera de los vivos.
- **Sin mezcla:** con parásitos. Nadie se mezcla nunca, como en el 184.
- **Con mezcla, sin parásitos.**

Cuánto se mezclan y cuántas crías mandan lejos empiezan repartidos de 0 a 10, uno sin relación con el otro. Las crías heredan los dos, y cada uno cambia en uno arriba o abajo en 1 de cada 10 nacimientos. Mezclarse no cuesta nada.

**Las medidas** son tres, al final y de media en los vivos: cuántas de cada 10 crías mezclan, cuántas mandan lejos y cuántas instrucciones miden.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (185901 a 185920), que no se usa:

| | Mezclan, de cada 10 | Mandan lejos, de cada 10 | Instrucciones, media |
|---|---|---|---|
| Con mezcla | 2,6 | 2,2 | **21,6** |
| Sin mezcla | no pueden | 3,0 | **37,5** |
| Con mezcla, sin parásitos | 1,5 | 1,8 | 18,6 |

No se extinguió ninguna. En el ensayo, lo que bajan las crías mandadas lejos no se distingue del azar. Predigo esa bajada porque en el 184 una defensa ya le quitó sitio a otra.

## Criterio

**Validez:** hacen falta 270 mundos con alguien vivo al final de las tres partidas. Contaré las extinciones de cada tipo.

Tres pruebas principales, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,0167 cada una:

1. **¿Dejan de alargarse?** **Predigo** que sí: con parásitos, acaban más cortos si pueden mezclarse que si no.
2. **¿Se separan menos?** **Predigo** que sí: con parásitos, mandan lejos a menos crías si pueden mezclarse.
3. **¿Se mezclan por los parásitos?** **Predigo** que sí: mezclan a más crías con parásitos que sin ellos.

**Potencia:** más del 99 % para la primera y la tercera, aunque los efectos fueran la mitad. Para la segunda, alrededor del 94 % con un efecto como el del ensayo y del 35 % si fuera la mitad.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | Mezclarse les quita el sitio a las otras dos |
| Sí | No | Sí | Mezclarse sustituye a alargarse, y no veo que a separarse |
| No | – | – | No veo que mezclarse sustituya a alargarse |
| – | – | No | No veo que se mezclen por los parásitos |

**Sin predicción:** si, pudiendo mezclarse, todavía se alargan o se separan más con parásitos que sin ellos.

## Límites conocidos

- **Mezclarse es gratis** y las otras dos cuestan. Con un precio podría salir otra cosa.
- Mezclarse también puede convenir por otras razones, y por eso está la partida sin parásitos.
- La pareja es cualquiera del mundo, aunque esté lejos.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 185001 185300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/185-tres-defensas/run.ts
node experiments/185-tres-defensas/analyze.ts
```
