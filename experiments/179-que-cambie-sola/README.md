# 179: ¿Adónde llega la costumbre si puede cambiar sola?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Hasta ahora separarse era todo o nada: una madre mandaba lejos a todas sus crías o a ninguna (175, 177 y 178). **Si cada madre puede mandar lejos a una parte, y esa parte cambia un poco de madre a cría, ¿adónde llega? ¿Es otra donde hay parásitos de barrio?**

Nadie elige el resultado: solo quedan las costumbres de quienes dejan más descendencia.

## Diseño

150 mundos nuevos (semillas 179001 a 179150), como en el 178: nadie se mezcla nunca, con los mismos programas adaptados, y se pierde el 40 % de las crías que van lejos.

**La costumbre** es cuántas de cada 10 crías manda lejos una madre, de 0 a 10. Los 1.200 que empiezan se reparten por igual entre las once posibilidades, así que la media es 5. Las crías heredan la de su madre, y en 1 de cada 10 nacimientos sube o baja en uno.

Dos partidas de 20.000 ticks **con parásitos de barrio** y dos **sin parásitos**.

**La medida** es la costumbre media de los vivos al final, de media en las dos partidas. Si no diera ninguna ventaja ni desventaja, seguiría alrededor de 5. Las partidas en que no queda nadie cuentan como cero.

**Nuevo en el código:** `afar` y `afarRate`, apagados por defecto y con su prueba automática. Lo anterior sigue saliendo idéntico.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (179901 a 179920), que no se usa. Crías que se mandan lejos, de cada 10:

| Ticks | 1.000 | 3.000 | 8.000 | 20.000 |
|---|---|---|---|---|
| Con parásitos | 5,0 | 5,7 | 6,4 | **7,4** |
| Sin parásitos | 2,6 | 2,0 | 2,3 | **2,6** |

Varía mucho de una partida a otra: con parásitos, 23 de 40 acaban en 8 o más, y 3 por debajo de 2. No se extinguió ninguna.

## Criterio

**Validez:** hacen falta 135 mundos con población al empezar.

Tres pruebas principales al final de las partidas, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,0167 cada una:

1. **¿Se mandan lejos más crías con parásitos que sin ellos?** **Predigo** que sí.
2. **Con parásitos, ¿sube de 5?** **Predigo** que sí.
3. **Sin parásitos, ¿baja de 5?** **Predigo** que sí.

**Potencia:** más del 99 % para las tres con efectos como los del ensayo, e incluso si fueran la mitad.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | La misma costumbre va en sentidos opuestos según haya o no parásitos |
| Sí | Sí | No | Los parásitos la empujan hacia arriba, y sin ellos no veo que baje |
| Sí | No | Sí | Sin ellos baja, y con ellos no veo que suba |
| No | – | – | No veo que los parásitos cambien adónde llega |

**Sin predicción:** cuántas partidas se extinguen.

## Límites conocidos

- Como la costumbre no puede bajar de 0 ni subir de 10 y cambia siempre un poco, la media no llegará a los extremos aunque fueran lo mejor.
- Un solo precio, el 40 %. Con otro, la costumbre llegaría a otro sitio.
- Empieza repartida por igual. No dice si llegaría a lo mismo partiendo de cero.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 179001 179150 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/179-que-cambie-sola/run.ts
node experiments/179-que-cambie-sola/analyze.ts
```

## Resultados

Ejecutado el 2027-01-02 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 150 mundos; pedía 135. Se extinguieron 3 de las 300 partidas con parásitos, que cuentan como cero, y ninguna sin ellos.

1. **¿Se mandan lejos más crías con parásitos? Sí.** Son 3,8 más de cada 10, con un intervalo del 95 % de 3,3 a 4,3, p = 0,00005. Pasa en 133 de 150 mundos. Predicción cumplida.
2. **Con parásitos, ¿sube de 5? Sí, pero poco.** Llega a 5,9, de 5,4 a 6,3, p = 0,0005. Predicción cumplida.
3. **Sin parásitos, ¿baja de 5? Sí.** Llega a 2,1, de 1,8 a 2,4, p = 0,00005. Predicción cumplida.

| Ticks | 1.000 | 3.000 | 8.000 | 20.000 |
|---|---|---|---|---|
| Con parásitos | 4,1 | 4,7 | 5,3 | **5,9** |
| Sin parásitos | 2,1 | 1,8 | 2,0 | **2,1** |

**El ensayo exageraba la segunda:** daba 7,4.

**La media esconde dos finales.** En cuántas partidas acaba la costumbre en cada tramo:

| Crías lejos, de cada 10 | 0 a 2 | 2 a 4 | 4 a 6 | 6 a 8 | 8 a 10 |
|---|---|---|---|---|---|
| Con parásitos | **71** | 28 | 26 | 50 | **122** |
| Sin parásitos | **227** | 26 | 9 | 26 | 12 |

Con parásitos hay muchas arriba, bastantes abajo y pocas en medio. No lo había predicho.

**Lo que miré después:** en todas las partidas con parásitos que siguen vivas, los parásitos también siguen, y matando. Pero donde la costumbre acaba abajo mueren menos: 16.000 en los últimos 12.000 ticks, de mediana, contra 70.000 donde acaba arriba.

## Conclusión

**Nadie impone la costumbre, y los parásitos la empujan hacia arriba.** Sin ellos baja, porque mandar lejos a las crías sale caro.

**Pero no siempre llega arriba.** Un cuarto de las poblaciones con parásitos acaba con las familias juntas y, aun así, aguanta. Puede que haya dos formas estables de vivir con ellos, o que a esas poblaciones les falte tiempo.

**Lo que no prueba:**

- Que sean dos finales estables. Para eso hay que empezar desde cada lado y ver si se quedan.
- Por qué mueren menos donde las familias siguen juntas.
