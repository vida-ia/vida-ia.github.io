# 139: ¿Los parásitos hacen que convivan más familias?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Los parásitos ayudan algo al que es raro y hunden al que es común (133). Entonces ninguna familia debería poder quedarse con todo el mundo, y convivirían más. En ecología es una de las explicaciones de por qué hay tantas especies de árboles en una selva: los enemigos de cada una se acumulan donde abunda. Se conoce como hipótesis de Janzen y Connell. ¿Pasa aquí?

## Diseño

300 mundos nuevos (semillas 139001 a 139300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. De cada uno cojo **seis programas**, los más repetidos que puedan vivir solos y que se diferencien entre sí en más de 9 instrucciones. Con 200 copias de cada uno lleno un mundo. Cada programa y sus descendientes son una familia.

Partidas de 4.000 ticks, cuatro de cada tipo, con mutación, sin mezcla y sin el escalón en lo que cuesta vivir:

- **Sano:** sin parásitos.
- **Intermedios:** 3 crías por víctima.
- **Mismas muertes, al azar:** en cada tick mueren tantos como mataron los intermedios en su partida, pero escogidos al azar entre todos. Mientras haya vivos, matan igual que ellos y no miran a quién.
- **De 8 crías,** más fuertes, y sus mismas muertes al azar.

**La medida:** cuántas familias tienen a alguien vivo a los 2.000 ticks, de media en las cuatro partidas de cada mundo. Una partida donde no queda nadie cuenta cero.

## Qué he visto antes de lanzar

**Dos prototipos.** Con diez familias (8 mundos) solo la mitad de los mundos tenía diez programas válidos y casi no se veía diferencia. Con seis (14 mundos, 139931 a 139944) sí. Y **un ensayo de 30** (139901 a 139930), que no se usan. **En 11 de los 30 no encontré seis programas válidos.** En los otros 19, a los 2.000 ticks:

| | Familias que quedan (media) | Partidas donde no queda nadie |
|---|---|---|
| Sano | 4,1 | 0 de 76 |
| Intermedios | **4,6** | 0 de 76 |
| Sus mismas muertes, al azar | 3,9 | 2 de 76 |
| De 8 crías | **2,4** | 5 de 76 |
| Sus mismas muertes, al azar | 0,6 | 63 de 76 |

## Criterio

**Validez:** hacen falta 150 mundos con seis programas válidos. Espero unos 190. **Control positivo:** la medida nota lo que tiene que notar. Con las muertes de los de 8 crías repartidas al azar quedan menos familias que en el mundo sano, en la mayoría de los mundos, con p < 0,05.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **Intermedios contra sano.** **Predigo** que quedan más familias con los intermedios en la mayoría.
2. **Intermedios contra sus mismas muertes al azar.** **Predigo** que quedan más con los parásitos en la mayoría.
3. **De 8 crías contra sano.** **Predigo** que quedan menos familias con los parásitos en la mayoría.

**Potencia:** espero un cuarto de empates. Con 140 mundos decididos, 99 % si la proporción real es de 70 de cada 100, 88 % si es de 65 y 66 % si es de 62. En el ensayo, la primera sale en 11 de 14.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | Unos pocos parásitos conservan familias porque eligen a quién matan, y demasiados las destruyen |
| Sí | No se ve | Cualquiera | Conservan más que un mundo sano, y no puedo decir que sea por a quién matan |
| No se ve | Sí | Cualquiera | Compensan el daño de sus muertes, y no veo que lleguen a mejorar un mundo sano |
| No se ve | No se ve | Cualquiera | No veo que hagan convivir más familias |

**Secundarias, sin umbral:** lo mismo a los 500, 1.000 y 4.000 ticks, y con una medida que tiene en cuenta lo repartidas que están las familias y no solo si queda alguien.

## Límites conocidos

- **Solo retrasan la pérdida.** Aquí no llegan familias nuevas, así que a la larga solo puede bajar.
- Las familias empiezan siendo copias idénticas, el caso más favorable para los parásitos.
- Con 8 crías, el control de muertes al azar vacía casi todas las partidas, y ahí no sirve para comparar.
- Los parásitos no distinguen el espacio. En la selva, los enemigos se acumulan cerca del árbol madre, y aquí caen en cualquier sitio.
- Solo cuentan los mundos con seis programas válidos y distintos, que son los más variados.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 139001 139300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/139-varias-familias/run.ts
node experiments/139-varias-familias/analyze.ts
```

## Resultados

Ejecutado la mañana del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. En 232 mundos encontré seis programas válidos; pedía 150. **Control positivo:** con las muertes de los de 8 crías repartidas al azar quedan menos familias que en el mundo sano en 231 de 231.

1. **Intermedios contra sano:** quedan más familias con los parásitos en 158 de 193 mundos, p = 7e-20. Predicción cumplida.
2. **Intermedios contra sus mismas muertes al azar:** quedan más con los parásitos en 185 de 206, p = 6e-34. Predicción cumplida.
3. **De 8 crías contra sano:** quedan menos con los parásitos en 201 de 219, p = 3e-40. Predicción cumplida.

| Familias que quedan, de seis (media) | 500 ticks | 1.000 | 2.000 | 4.000 |
|---|---|---|---|---|
| Sano | 5,6 | 5,1 | 4,2 | 3,0 |
| Intermedios | 5,7 | 5,4 | **4,7** | 3,4 |
| Sus mismas muertes, al azar | 5,5 | 4,9 | 4,0 | 2,9 |
| De 8 crías | 3,1 | 3,0 | **2,6** | 2,1 |
| Sus mismas muertes, al azar | 1,4 | 0,7 | 0,6 | 0,4 |

En esa última fila, 778 de las 928 partidas ya estaban vacías a los 1.000 ticks. Con los parásitos de 8 crías, 29.

La otra medida, la que mira también lo repartidas que están, dice lo mismo: a los 2.000 ticks hay más reparto con los intermedios que en el mundo sano en 179 de 231 mundos.

## Conclusión

**Unos pocos parásitos hacen que convivan más familias, y demasiados las destruyen.** No es por matar, porque las mismas muertes al azar no conservan nada. Es por matar al que abunda. Encaja con la hipótesis de Janzen y Connell sobre las selvas.

**Es una ventaja modesta y un retraso, no un equilibrio.** Es media familia más de seis, y con los intermedios también se van perdiendo: de 5,7 a los 500 ticks a 3,4 a los 4.000.

**Lo que no prueba:**

- Que la convivencia dure. Haría falta que llegaran familias nuevas, o mundos más grandes.
- Dónde está el punto bueno. Solo probé dos fuerzas.
- Que en la selva pase por lo mismo. Aquí los parásitos caen en cualquier sitio, y allí importa la distancia.
