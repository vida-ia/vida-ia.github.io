# 191: Si hay que mezclarse con el vecino, ¿conviene alejarse?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 190, con el vecino de pareja, se mezclaban algo más y no se alejaban más. Pero podían elegir cuánto mezclarse, y eso era gratis. **¿Y si todas las crías se mezclan siempre?** Entonces la única forma de tener otro vecino es nacer lejos. Si alejarse sirve para no cruzarse con la familia, aquí tendría que notarse.

## Diseño

200 mundos nuevos (semillas 191001 a 191200). Los programas no pueden alargarse. Cuántas de cada 10 crías se mandan lejos empieza repartido de 0 a 10 y cambia sola, y se pierde el 40 % de las que van lejos. Mezclarse es gratis.

Los mismos programas juegan cinco partidas de 20.000 ticks:

- **Con cualquiera:** todas las crías se mezclan, y la pareja es cualquiera de los vivos. Con parásitos de barrio.
- **Con el vecino:** todas se mezclan, y la pareja es la más cercana. Con parásitos de barrio.
- Lo mismo **sin parásitos**, de las dos formas.
- **Sin mezcla**, con parásitos de barrio. Solo sirve de control.

**La medida** es cuántas de cada 10 crías mandan lejos los vivos al final, de media.

## Qué he visto antes de lanzar

**Un primer ensayo de 22 mundos**, como el 190 pero con separarse también gratis. No servía: se alejaban casi 9 de cada 10 en todas las partidas, también sin parásitos, y ya no quedaba sitio para ver diferencias.

**Un segundo ensayo de 24 mundos** (191901 a 191924), con este diseño, que no se usa. En 21 quedaba alguien en las cinco partidas:

| Crías lejos, de cada 10 | 1.000 ticks | 3.000 | 8.000 | 20.000 |
|---|---|---|---|---|
| Con cualquiera | 2,8 | 2,8 | 2,9 | **4,1** |
| Con el vecino | 3,1 | 2,4 | 2,2 | **2,4** |
| Con cualquiera, sin parásitos | 3,0 | 2,8 | 3,0 | **3,9** |
| Con el vecino, sin parásitos | 2,7 | 2,2 | 2,4 | **2,6** |
| Sin mezcla | 4,4 | 5,8 | 6,2 | **7,0** |

**Sale al revés de mi idea.** Con el vecino se alejan menos, no más, y también sin parásitos. Lo que predigo sale del ensayo. La quinta partida la añadí después de ver las otras cuatro, porque faltaba un control.

## Criterio

**Validez:** hacen falta 150 mundos con alguien vivo al final de las cinco partidas. Contaré las extinciones de cada tipo; en el ensayo, dos de las tres fueron sin mezcla. **Control positivo:** con parásitos, los que nunca se mezclan se alejan más que los que se mezclan con cualquiera, con p < 0,05.

Dos pruebas principales, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **Con parásitos, ¿cambia cuánto se alejan según la pareja?** **Predigo** que sí: menos con el vecino que con cualquiera.
2. **¿Y sin parásitos?** **Predigo** que también, y en la misma dirección.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo, y más del 90 % si fueran la mitad.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Mezclarse con el vecino hace alejarse menos, y no tiene que ver con los parásitos |
| Sí | No | Solo lo veo con parásitos |
| No | Sí | Solo lo veo sin parásitos |
| No | No | No veo que la pareja cambie cuánto se alejan |

Si alguna sale en la dirección contraria, será un fallo de mi predicción y apoyará la idea de partida.

**Sin predicción:** cuánto cambian los parásitos la costumbre con cada pareja.

## Límites conocidos

- No dirá por qué. Las mezclas pueden romper programas, y eso podría pasar más con parejas lejanas.
- Mezclarse siempre no es lo que elegían en el 190, donde acababan en unas 3 o 4 de cada 10.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 191001 191200 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/191-alejarse-del-vecino/run.ts
node experiments/191-alejarse-del-vecino/analyze.ts
```

## Resultados

Ejecutado el 2027-01-02 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 192 de los 200 mundos; pedía 150. Se extinguieron 5 partidas sin mezcla, 3 con cualquiera y 3 con el vecino, todas con parásitos. **Control positivo:** los que nunca se mezclan mandan lejos 4,8 crías más de cada 10 que los que se mezclan con cualquiera, p = 0,00005.

| | Crías lejos, de cada 10 |
|---|---|
| Con cualquiera | 2,0 |
| Con el vecino | 1,9 |
| Con cualquiera, sin parásitos | 2,0 |
| Con el vecino, sin parásitos | 1,9 |
| Sin mezcla, con parásitos | **6,8** |

1. **Con parásitos, ¿cambia según la pareja? No lo veo.** Son 0,1 crías más de cada 10 con cualquiera, con un intervalo del 95 % de -0,2 a 0,4, p = 0,49. Predicción fallada.
2. **¿Y sin parásitos? Tampoco.** Son 0,1 más, de -0,2 a 0,4, p = 0,44. Predicción fallada.

**Lo que miraba sin predicción:** si todos se mezclan, tampoco veo que los parásitos cambien la costumbre, ni con cualquiera (0,0, de -0,3 a 0,3) ni con el vecino (0,0, de -0,2 a 0,3).

## Conclusión

**El ensayo me engañó.** En 21 mundos la diferencia era de 1,6 y de 1,3 crías, con p = 0,006 y 0,02. En 192 mundos se queda en 0,1. No hay nada que explicar.

**Tampoco vuelve la idea de partida:** con el vecino no se alejan más.

**Lo que sí se ve es el control, y es muy grande.** Si nadie se mezcla, los parásitos llevan a mandar lejos a casi 7 de cada 10 crías. Si todos se mezclan, a 2, lo mismo que en un mundo sin parásitos. Mezclarse deja sin trabajo a separarse.

**Lo que no prueba:**

- Que sean iguales. No fijé un margen de antemano, así que solo puedo dar los intervalos.
- Cuánta mezcla hace falta para que separarse sobre. Aquí solo hay todo o nada.
