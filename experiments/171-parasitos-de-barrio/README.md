# 171: ¿Y si los parásitos son de barrio?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mezclarse con el vecino más cercano protege menos que con cualquiera (166). Pero allí los parásitos caían en cualquier sitio del mundo. En la naturaleza muchos llegan solo a quien está cerca. **Si los parásitos también se quedan en el barrio, ¿sigue protegiendo menos el vecino? ¿Lo mismo que antes?**

Podría importar en los dos sentidos. Si el barrio entero se parece, un parásito local lo tiene más fácil. Pero si cada barrio es distinto, no puede saltar a otro donde su programa también encaje.

## Diseño

170 mundos nuevos (semillas 171001 a 171170), como en el 166: parásitos que dejan 20 crías siempre, partidas de 24.000 ticks y toda la población mezclándose en 3 de cada 10 crías. El mundo mide 128 por 128 casillas. Cuatro partidas por mundo:

| | La pareja es cualquiera | La pareja es el vivo más cercano |
|---|---|---|
| **Los parásitos caen en cualquier sitio en cada tick** | sí | sí |
| **Los parásitos se mueven una casilla por tick como mucho** | sí | sí |

En las dos clases, las crías del parásito nacen donde murió la víctima, y de vez en cuando llega uno de fuera a un sitio al azar.

**La medida** es cuántas víctimas matan los parásitos en toda la partida.

## Qué he visto antes de lanzar

Un primer intento dejaba moverse hasta tres casillas por tick. Lo cambié a una tras 10 mundos porque así se alejaban demasiado para llamarlos de barrio.

**Un ensayo de 20 mundos** (171901 a 171920), que no se usa. Cuentan 18:

| Parásitos | Muertes con cualquiera | Muertes con el más cercano | Veces más |
|---|---|---|---|
| En cualquier sitio | 6.068 | 11.023 | 2,0 (13 de 18 mundos) |
| De barrio | 7.133 | 10.717 | 2,1 (17 de 18 mundos) |

Las muertes son medianas; las veces, medias de cada mundo con logaritmos. De una clase de parásito a la otra, el efecto de la pareja cambia 1,05 veces, con un intervalo del 95 % de 0,73 a 1,51.

## Criterio

**Validez:** hacen falta 125 mundos con más de un vivo al final de las cuatro partidas. **Control positivo:** se repite el 166. Con parásitos que caen en cualquier sitio mueren más con el más cercano, con p < 0,05.

Dos pruebas principales:

1. **Con parásitos de barrio, ¿protege menos el vecino?** Diferencia media en cada mundo, cambiando signos al azar, bilateral, umbral p < 0,025. **Predigo** que sí: mueren más con el más cercano.
2. **¿Lo mismo que antes?** Prueba de equivalencia. Divido las veces más que mueren con una clase de parásito entre las veces más con la otra. **Predigo** que da casi igual: el intervalo del 95 % entero queda entre 0,71 y 1,41. Un cambio menor que ese no me parece importante frente a un efecto que dobla las muertes.

**Potencia:** más del 99 % para la primera. Para la segunda, más del 99 % si de verdad da igual, y un 90 % si el efecto cambiara 1,15 veces.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | El vecino protege menos, y da casi igual hasta dónde lleguen los parásitos |
| Sí | No | Protege menos en los dos casos, y no puedo decir que sea en la misma medida |
| No | Sí | Resultado confuso: habría que mirar el control |
| No | No | Con parásitos de barrio no veo que el vecino proteja menos |

**Sin predicción:** si los parásitos de barrio matan más o menos que los otros.

## Límites conocidos

- Una casilla por tick no es quedarse quieto: en la vida de un parásito, unos 200 ticks de media, puede alejarse bastantes casillas.
- Los que llegan de fuera caen en cualquier sitio en las dos clases.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 171001 171170 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/171-parasitos-de-barrio/run.ts
node experiments/171-parasitos-de-barrio/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple por poco. Cuentan 132 de los 170 mundos; pedía 125. **Control positivo:** con parásitos que caen en cualquier sitio mueren 2,1 veces más con el más cercano, p = 0,00005.

1. **Con parásitos de barrio, ¿protege menos el vecino? Sí.** Mueren 2,2 veces más, con un intervalo del 95 % de 1,8 a 2,5, p = 0,00005. Pasa en 108 de 132 mundos. Predicción cumplida.
2. **¿Lo mismo que antes? La prueba sale, pero no me fío de ella.** El efecto cambia 1,03 veces, con un intervalo de 0,86 a 1,24, dentro del margen. Pero solo mira los mundos donde sobrevivieron las cuatro poblaciones, y lo importante estaba en los otros.

**Se extinguieron muchas más poblaciones con parásitos de barrio.** No lo había previsto ni tenía una prueba para ello:

| Poblaciones extinguidas, de 170 | La pareja es cualquiera | La pareja es el más cercano |
|---|---|---|
| Parásitos en cualquier sitio | 4 | 4 |
| Parásitos de barrio | **16** | **37** |

Con parásitos de barrio, en 22 mundos se extingue solo la población que se mezcla con el vecino, y en 1 solo la otra, p = 6e-6. En los 12 mundos donde se extingue solo una de las dos poblaciones que se mezclan con cualquiera, es siempre la de los parásitos de barrio, p = 0,0005. Casi todas desaparecen en los primeros 8.000 ticks.

**En el ensayo lo tenía delante:** se extinguieron dos poblaciones de veinte, las dos con parásitos de barrio y mezclándose con el vecino. Anoté que no contaban y no miré cuáles eran.

## Conclusión

**El vecino también protege menos con parásitos de barrio.** Eso queda claro.

**No digo que dé igual hasta dónde lleguen los parásitos.** Entre los supervivientes las muertes cambian en la misma proporción, pero los parásitos de barrio acaban con más poblaciones, sobre todo con las que se mezclan entre vecinos. Por eso pongo el resultado a medias, aunque las dos pruebas salieran como dije.

**Lo que no prueba:**

- Lo de las extinciones lo encontré después de mirar. Hay que repetirlo con mundos nuevos y una predicción escrita antes.
