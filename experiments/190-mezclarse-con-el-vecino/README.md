# 190: Si la pareja es el vecino, ¿hace falta separarse más?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Junto a una madre suele estar su familia. Mezclarse con el vecino es entonces mezclarse con alguien parecido, y protege menos contra los parásitos (166). Si las crías nacieran lejos, el vecino ya no sería de la familia. Por eso se dice a veces que alejarse sirve para no cruzarse con parientes. **Si la pareja es siempre la más cercana, ¿se separan más, o se arreglan de otra forma?**

## Diseño

300 mundos nuevos (semillas 190001 a 190300), con parásitos de barrio. Los programas no pueden alargarse. Hay dos costumbres, que empiezan repartidas de 0 a 10 de cada 10 crías, una sin relación con la otra, y cambian solas:

- **Mezclarse**, que es gratis.
- **Mandar lejos a las crías**, perdiendo el 40 %.

Los mismos programas juegan cuatro partidas de 20.000 ticks:

- **Con cualquiera:** la pareja es cualquiera de los vivos.
- **Con el vecino:** la pareja es la más cercana.
- Lo mismo **sin parásitos**, de las dos formas.

**Las medidas** son cuántas de cada 10 crías mezclan y cuántas mandan lejos los vivos al final, de media.

## Qué he visto antes de lanzar

**Un ensayo de 24 mundos** (190901 a 190924), que no se usa. En 23 quedaba alguien en las cuatro partidas:

| | Mezclan, de cada 10 | Mandan lejos, de cada 10 |
|---|---|---|
| Con cualquiera | 3,0 | 2,7 |
| Con el vecino | **3,6** | **2,3** |
| Con cualquiera, sin parásitos | 1,5 | 2,4 |
| Con el vecino, sin parásitos | 1,6 | 2,2 |

**Mi idea era que con el vecino se separarían más, y el ensayo no la apoya.** La subida de la mezcla no se distingue del azar con tan pocos mundos (p = 0,15). La predigo porque en el 165 ya pasó algo parecido: con el vecino se mezclaban en el 30 % de los nacimientos, y con cualquiera en el 26 %.

## Criterio

**Validez:** hacen falta 270 mundos con alguien vivo al final de las cuatro partidas. Contaré las extinciones de cada tipo. **Control positivo:** con el vecino, mezclan a más crías con parásitos que sin ellos, con p < 0,05.

Dos pruebas principales, sobre la media de los mundos:

1. **¿Se mezclan más si la pareja es el vecino?** **Predigo** que sí, con parásitos. Bilateral, cambiando signos al azar, p < 0,025.
2. **¿Se separan igual?** Es una prueba de equivalencia. **Predigo** que sí: el intervalo del 95 % de la diferencia en crías mandadas lejos cabe entero entre -1 y 1 de cada 10.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo. Si el primero fuera la mitad, alrededor de un 70 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Contra la familia cercana se mezclan más, no se separan más |
| Sí | No | Se mezclan más, y no puedo decir que se separen igual |
| No | Sí | Se separan igual, y no veo que se mezclen más |
| No | No | No puedo decir ninguna de las dos cosas |

Si la segunda no sale, miraré hacia dónde va la diferencia.

**Sin predicción:** las mismas dos comparaciones sin parásitos.

## Límites conocidos

- **Mezclarse es gratis y separarse no.** Si fuera al revés, quizá se arreglarían separándose.
- Una cría mandada lejos cae en cualquier parte del mundo. No hay distancias intermedias.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 190001 190300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/190-mezclarse-con-el-vecino/run.ts
node experiments/190-mezclarse-con-el-vecino/analyze.ts
```
