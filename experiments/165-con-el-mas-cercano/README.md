# 165: ¿Y si solo pueden mezclarse con el más cercano?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 158 y el 164 cada programa heredaba cuánto se mezclaba, y la pareja era cualquiera del mundo. En la naturaleza suele ser quien está cerca, que muchas veces es familia. Mezclarse con un familiar cambia menos a la cría, así que debería proteger menos de los parásitos. **¿Se mezclan entonces menos, porque sirve de poco, o más, para compensar?**

## Diseño

150 mundos nuevos (semillas 165001 a 165150). Como en el 164: cada programa tiene una dosis, en cuántas de cada diez crías se mezcla. Los 1.200 que empiezan la reciben al azar, las crías la heredan y una de cada veinte sale con un punto más o uno menos.

Cuatro partidas de 32.000 ticks por mundo, con los mismos programas y las mismas dosis al empezar:

| | Con parásitos que dejan 20 crías | Sin parásitos |
|---|---|---|
| **La pareja es cualquiera** | sí | sí |
| **La pareja es el vivo más cercano** | sí | sí |

**Las medidas** son la dosis media de los vivos en los dos últimos tramos de 8.000 ticks, y cuántas víctimas matan los parásitos en toda la partida.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (165901 a 165920), que no se usa:

| | Dosis con parásitos | Dosis sin parásitos | Muertes por parásitos, mediana |
|---|---|---|---|
| La pareja es cualquiera | 28 % | 13 % | 39.859 |
| La pareja es el más cercano | **38 %** | 11 % | 59.434 |

Con el más cercano se mezclaron más en 14 de 20 mundos, y murieron más en 17 de 20. Antes de verlo no sabía hacia qué lado iría.

## Criterio

**Validez:** hacen falta 120 mundos con vivos al final de las cuatro partidas. **Control positivo:** se repite el 158. Con cualquiera de pareja, la dosis es mayor con parásitos que sin ellos en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, las dos con parásitos, bilaterales, sobre la diferencia media entre las dos partidas de cada mundo, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **¿Cambia la dosis?** **Predigo** que se mezclan más si la pareja es el más cercano.
2. **¿Cambian las muertes?** Comparo cuántas veces más mueren en cada mundo, con logaritmos. **Predigo** que mueren más si la pareja es el más cercano.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo. Si fueran la mitad, un 94 % y un 90 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Mezclarse con el de al lado protege menos, y lo hacen más sin llegar a compensarlo |
| Sí | No | Se mezclan más, y no veo que mueran más |
| No | Sí | Protege menos, y no veo que respondan mezclándose más |
| No | No | No veo que importe con quién |

Una diferencia clara en el sentido contrario también se contará como tal.

**Sin predicción:** qué pasa con la dosis sin parásitos. En el ensayo la diferencia es de -2 puntos, con un intervalo de -6 a 1.

## Límites conocidos

- No mido el parentesco. Que el más cercano sea familia es lo habitual, porque las crías nacen al lado, pero aquí lo supongo.
- Dosis y muertes se afectan entre sí: una dosis mayor quita muertes, y más muertes empujan la dosis. Estas partidas no separan las dos cosas.
- Los parásitos llegan a cualquier sitio del mundo. Si también fueran vecinos, podría salir otra cosa.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 165001 165150 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/165-con-el-mas-cercano/run.ts
node experiments/165-con-el-mas-cercano/analyze.ts
```
