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

## Resultados

Ejecutado el 2027-01-02 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 294 de los 300 mundos; pedía 270. Con parásitos se extinguieron 4 partidas con cualquiera de pareja y 5 con el vecino; sin parásitos, 1 y 1. **Control positivo:** con el vecino, los parásitos suben la mezcla 2,1 crías de cada 10, p = 0,00005.

| | Mezclan, de cada 10 | Mandan lejos, de cada 10 |
|---|---|---|
| Con cualquiera | 3,3 | 2,3 |
| Con el vecino | **3,6** | **2,3** |
| Con cualquiera, sin parásitos | 1,5 | 1,9 |
| Con el vecino, sin parásitos | 1,5 | 2,1 |

1. **¿Se mezclan más con el vecino? Sí, un poco.** Son 0,3 crías más de cada 10, con un intervalo del 95 % de 0,1 a 0,5, p = 0,002. Predicción cumplida. En el ensayo la diferencia era de 0,5.
2. **¿Se separan igual? Sí.** La diferencia es de -0,1 crías de cada 10, con un intervalo de -0,4 a 0,2, dentro del margen de 1. Predicción cumplida.

**Lo que miraba sin predicción:** sin parásitos no veo diferencia en ninguna de las dos costumbres (p = 0,25 y p = 0,26).

## Conclusión

**Si la pareja es el vecino, se mezclan algo más, pero no se separan más.** La idea de la que partía, que se alejarían para no cruzarse con parientes, no se ve aquí.

**El efecto sobre la mezcla es pequeño.** Coincide en dirección y en tamaño con el del 165, que tenía otros mundos.

**Lo que no prueba:**

- Que alejarse nunca sirva para eso. Aquí mezclarse era gratis y separarse costaba el 40 % de las crías, así que lo barato era mezclarse más.
