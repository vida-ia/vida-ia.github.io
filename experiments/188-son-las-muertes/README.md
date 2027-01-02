# 188: ¿Son las muertes las que hacen separarse?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mandar lejos a las crías se extiende también contra parásitos que pueden caer en cualquier parte, donde alejarse de ellos no sirve (187). Mi sospecha era que son las muertes: dejan huecos repartidos por el mundo, y quien manda lejos a sus crías los aprovecha. **¿Pasa lo mismo si mueren otros tantos al azar, sin parásitos?**

## Diseño

200 mundos nuevos (semillas 188001 a 188200), como en el 187. Separarse es la única defensa: nadie se mezcla nunca y los programas no pueden alargarse. Cuántas de cada 10 crías se mandan lejos empieza repartido de 0 a 10 y cambia sola, y se pierde el 40 % de las que van lejos.

Los mismos programas juegan tres partidas de 20.000 ticks:

- **Parásitos:** caen en una casilla al azar en cada tick, como los "de cualquier parte" del 187.
- **Muertes al azar:** sin parásitos. En cada tick muere la misma parte de los vivos que mataron los parásitos de la primera partida en ese mismo tick, pero elegidos al azar.
- **Ni una cosa ni otra.**

En las tres hay además los accidentes de siempre, un 1 % por tick.

**La medida** es cuántas de cada 10 crías mandan lejos los vivos al final, de media.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (188901 a 188920), que no se usa:

| | Crías lejos, de cada 10 |
|---|---|
| Parásitos | **4,2** |
| Muertes al azar | **1,6** |
| Ni una cosa ni otra | 2,3 |

Se extinguió una partida con parásitos. **El ensayo va en contra de mi sospecha:** con las mismas muertes repartidas al azar, la costumbre no sube. Lo que predigo es eso.

## Criterio

**Validez:** hacen falta 180 mundos con alguien vivo al final de las tres partidas. Contaré las extinciones de cada tipo. **Control positivo:** los parásitos suben la costumbre respecto a un mundo sin ellos, con p < 0,05.

Dos pruebas principales, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **¿La suben más los parásitos que otras tantas muertes al azar?** **Predigo** que sí.
2. **¿Explican las muertes menos de la mitad de la subida?** **Predigo** que sí: con muertes al azar la costumbre queda por debajo del punto medio entre las otras dos.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo, e incluso si fueran la mitad.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | No son las muertes: importa a quién matan los parásitos |
| Sí | No | Las muertes ayudan, pero no bastan |
| No | No | Podrían ser las muertes |

**Sin predicción:** si las muertes al azar suben o bajan la costumbre respecto a un mundo sin ellas.

## Límites conocidos

- Se iguala la parte que muere en cada tick, no el número. Sin parásitos puede haber más vivos.
- Si no son las muertes, no dirá qué es. Los parásitos matan a los que se parecen, y eso cambia qué familias quedan.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 188001 188200 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/188-son-las-muertes/run.ts
node experiments/188-son-las-muertes/analyze.ts
```

## Resultados

Ejecutado el 2027-01-02 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 191 de los 200 mundos; pedía 180. Se extinguieron 9 partidas con parásitos, 6 con muertes al azar y ninguna de las otras. Las muertes al azar copian las de la partida con parásitos, así que también copian parte de sus extinciones. **Control positivo:** los parásitos suben la costumbre 2,4 crías de cada 10, p = 0,00005.

| | Crías lejos, de cada 10 |
|---|---|
| Parásitos | **4,4** |
| Muertes al azar | **2,1** |
| Ni una cosa ni otra | 2,0 |

1. **¿La suben más los parásitos? Sí.** Son 2,2 crías más de cada 10 que con las muertes al azar, con un intervalo del 95 % de 1,8 a 2,7, p = 0,00005. Predicción cumplida.
2. **¿Explican las muertes menos de la mitad? Sí.** La costumbre queda 1,0 por debajo del punto medio, de 0,7 a 1,4, p = 0,00005. Predicción cumplida.

**Lo que miraba sin predicción:** no veo que las muertes al azar suban la costumbre: 0,1 crías de cada 10, de -0,2 a 0,5, p = 0,40.

**Lo que miré después:** en cuántas partidas acaba la costumbre en cada tramo.

| Crías lejos, de cada 10 | 0 a 2 | 2 a 4 | 4 a 6 | 6 a 8 | 8 a 10 |
|---|---|---|---|---|---|
| Parásitos | 60 | 34 | 37 | 30 | 30 |
| Muertes al azar | 148 | 13 | 11 | 16 | 6 |
| Ni una cosa ni otra | 157 | 10 | 7 | 18 | 8 |

## Conclusión

**No son las muertes.** Mi sospecha del 187 era falsa: con las mismas repartidas al azar, todo sigue como en un mundo sano.

**Importa a quién matan.** Los parásitos matan a los que se parecen, y eso es lo que cambia.

**Una pista nueva:** con parásitos, las poblaciones acaban repartidas entre todos los tramos, casi como si la costumbre diera igual. Puede que estos parásitos no favorezcan separarse, sino que tapen lo que cuesta: cada vez gana la familia que los esquiva, mande lejos a sus crías o no.

**Lo que no prueba:**

- Esa última idea. Para eso hay que ver si quien se separa gana sitio o solo pierde menos.
