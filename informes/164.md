# 164: ¿Se mezclan más cuanto más aprietan los parásitos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 158 cada programa heredaba cuánto se mezclaba. Con parásitos muy agresivos se quedaron en el 28 % de las crías, y sin ellos en el 12 %. **Entre esos dos extremos, ¿responden poco a poco?** Podría ser una escalera, o un interruptor que solo salta con los más agresivos.

## Diseño

150 mundos nuevos (semillas 164001 a 164150). Como en el 158: cada programa tiene una dosis, en cuántas de cada diez crías se mezcla. Los 1.200 que empiezan la reciben al azar, las crías la heredan de su madre y una de cada veinte sale con un punto más o uno menos. Cada cría mide lo mismo que su madre y la longitud no cuesta nada.

Cuatro partidas por mundo, con los mismos programas y las mismas dosis al empezar. Cambia cuántas crías dejan los parásitos por víctima:

- **Ninguno:** un mundo sin parásitos.
- **3 crías.**
- **8 crías.**
- **20 crías,** como en el 158.

Duran 32.000 ticks. En el 158 la dosis media ya casi no cambiaba desde los 24.000. **La medida** es la dosis media de los vivos en los dos últimos tramos de 8.000 ticks.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (164901 a 164920), que no se usa. En uno se extinguió la población en alguna partida y no cuenta:

| Crías que deja cada parásito | Ninguno | 3 | 8 | 20 |
|---|---|---|---|---|
| Dosis media al final | 15 % | 17 % | 25 % | **33 %** |
| Más que en la columna anterior | – | 12 de 19 | 14 de 19 | 16 de 19 |

## Criterio

**Validez:** hacen falta 120 mundos con vivos al final de las cuatro partidas. **Control positivo:** se repite el 158. Con 20 crías la dosis es mayor que sin parásitos en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, bilaterales, sobre la diferencia media entre dos partidas del mismo mundo, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **¿De 3 a 8 crías?** **Predigo** que con 8 se mezclan más.
2. **¿De 8 a 20 crías?** **Predigo** que con 20 se mezclan más.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo. Si fueran de 4 puntos, un 73 % para la primera y un 97 % para la segunda.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Responden poco a poco: cuanto más aprietan, más se mezclan |
| Sí | No | Suben hasta un punto, y no veo que sigan |
| No | Sí | Solo responden a los más agresivos |
| No | No | No veo que la dosis siga a la presión |

**Sin predicción:** si con 3 crías se mezclan más que sin parásitos. En el ensayo la diferencia es de 2 puntos, con un intervalo de -1 a 5, y eso no me da base para apostar.

## Límites conocidos

- Más crías por víctima también quiere decir más parásitos. Aquí «apretar» es las dos cosas juntas.
- Sin parásitos la dosis no llega a cero, porque las crías siguen cambiando y desde cero solo se puede subir. Ese es el suelo.
- La escalera es de medias. Dentro de cada mundo puede haber saltos.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 164001 164150 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/164-cuanto-aprietan/run.ts
node experiments/164-cuanto-aprietan/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 147 de los 150 mundos; pedía 120. **Control positivo:** con 20 crías la dosis es mayor que sin parásitos en 134 de 147 mundos, p = 2e-26.

1. **¿De 3 a 8 crías? Sí.** Se mezclan 5 puntos más, con un intervalo del 95 % de 3 a 8, p = 0,00005. Predicción cumplida.
2. **¿De 8 a 20 crías? Sí.** Se mezclan otros 5 puntos más, de 3 a 8, p = 0,00005. Predicción cumplida.

| Crías que deja cada parásito | Ninguno | 3 | 8 | 20 |
|---|---|---|---|---|
| Dosis media al final | 12 % | 16 % | 22 % | **27 %** |
| Dosis en la mediana de los mundos | 9 % | 10 % | 14 % | 21 % |
| Más que en la columna anterior | – | 82 de 147 | 99 de 147 | 109 de 147 |

**Lo que miraba sin predicción:** con 3 crías también se mezclan más que sin parásitos, 4 puntos, con un intervalo de 2 a 7, p = 0,002. Pero es cosa de algunos mundos: pasa en 82 de 147, y la mediana casi no se mueve.

## Conclusión

**Es una escalera, no un interruptor.** Cuanto más aprietan los parásitos, más se mezclan las víctimas, y cada escalón añade unos 5 puntos.

**Ni con los más agresivos llegan a la mitad.** Una dosis moderada ya quita casi todas las muertes (160), y mezclarse más solo añade coste.

**Lo que no prueba:**

- Si responden a que haya más parásitos o a que cada uno deje más crías. Van juntas.
- Qué pasaría con parásitos todavía más agresivos.
