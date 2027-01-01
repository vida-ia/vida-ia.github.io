# 173: ¿Son peligrosos porque nacen junto a la familia?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Los parásitos de barrio acaban con más de la mitad de las poblaciones que no se mezclan (172). Son distintos en dos cosas a la vez: se mueven poco, y por eso sus crías se quedan donde murió la víctima, que es donde suele estar su familia. **¿Qué los hace tan peligrosos, moverse poco o empezar la vida junto a la familia de la víctima?**

## Diseño

300 mundos nuevos (semillas 173001 a 173300), como en el 172 pero sin mezcla: nadie se mezcla nunca. Partidas de 8.000 ticks con parásitos que dejan 20 crías. Tres partidas por mundo:

| | Cómo se mueven | Dónde nacen |
|---|---|---|
| **De barrio** | una casilla por tick como mucho | donde murió la víctima |
| **De barrio, nacidos lejos** | una casilla por tick como mucho | en una casilla al azar del mundo |
| **En cualquier sitio** | a una casilla al azar en cada tick | donde murió la víctima, y saltan enseguida |

Las dos primeras solo cambian en dónde nacen.

**Nuevo en el código:** `scatter` en los parásitos, apagado por defecto y con su prueba automática. Lo anterior sigue saliendo idéntico.

**La medida** es si la población se extingue.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (173901 a 173920), que no se usa:

| | Extinguidas, de 20 |
|---|---|
| De barrio | **14** |
| De barrio, nacidos lejos | **0** |
| En cualquier sitio | 1 |

Además, en el 160 no se extinguió ninguna de las 120 poblaciones que no se mezclaban, con parásitos que caían en cualquier sitio.

## Criterio

**Validez:** hacen falta 270 mundos con población al empezar. **Control positivo:** se extinguen más con los de barrio que con los que caen en cualquier sitio, con p < 0,05, mirando los mundos donde se extingue solo una de las dos.

Dos pruebas principales:

1. **¿Importa dónde nacen?** De barrio contra de barrio nacidos lejos, igual que el control, bilateral, umbral p < 0,025. **Predigo** que se extinguen más cuando nacen donde murió la víctima.
2. **Nacidos lejos, ¿son como los que caen en cualquier sitio?** Prueba de equivalencia sobre la parte de poblaciones extinguidas. **Predigo** que sí: el intervalo del 95 % de la diferencia entero queda entre -5 y 5 puntos.

**Potencia:** más del 99 % para la primera. Para la segunda, alta si las dos partes son de un 2 % o menos, y baja si alguna llega al 5 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | El peligro está en nacer junto a la familia; moverse poco, por sí solo, no extingue más |
| Sí | No | Nacer allí importa, y no puedo descartar que moverse poco también cambie algo |
| No | Sí | Contradictorio si sale el control: habría que revisar |
| No | No | No es por dónde nacen |

## Límites conocidos

- «Familia» es una forma de hablar: las crías de las víctimas nacen al lado de su madre, y el vecino se parece más que otro cualquiera (166), pero aquí no sigo parentescos.
- Nacer juntos también junta a los propios parásitos. No separo que encuentren parientes de la víctima de que simplemente vayan muchos a la vez.
- Una población que se extingue después de los 8.000 ticks cuenta como viva.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 173001 173300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/173-nacer-junto-a-la-familia/run.ts
node experiments/173-nacer-junto-a-la-familia/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 270. **Control positivo:** en 151 mundos se extingue solo la población con parásitos de barrio, y en ninguno solo la de los que caen en cualquier sitio, p = 7e-46.

| Parásitos | Extinguidas, de 300 | Muertes si sobreviven, mediana |
|---|---|---|
| De barrio | **156** | 32.990 |
| De barrio, nacidos lejos | **1** | 42.162 |
| En cualquier sitio | **5** | 53.612 |

1. **¿Importa dónde nacen? Sí, muchísimo.** En 155 mundos se extingue solo la población cuyos parásitos nacen donde murió la víctima, y en ninguno solo la otra, p = 4e-47. Predicción cumplida.
2. **Nacidos lejos, ¿son como los que caen en cualquier sitio? Sí.** La diferencia es de -1,3 puntos, con un intervalo del 95 % de -3 a 0, dentro del margen de 5. Predicción cumplida.

## Conclusión

**El peligro está en dónde nacen, no en moverse poco.** Con el mismo movimiento, basta con que las crías del parásito nazcan en otro sitio para que casi ninguna población se extinga.

**Extinguir no es matar más.** Donde la población sobrevive, los parásitos de barrio matan menos en total que los otros. Lo peligroso parece ser que maten a la vez, no cuántos.

**Lo que no prueba:**

- Si es porque encuentran a la familia de la víctima o porque nacen muchos juntos. Las dos cosas van unidas aquí.
