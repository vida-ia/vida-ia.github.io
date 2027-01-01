# 166: ¿Protege menos mezclarse con el vecino?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 165, los que solo podían mezclarse con el vivo más cercano se mezclaban algo más y morían más. Parecía que esa mezcla protege menos, pero allí cada población elegía cuánto mezclarse, y las dos cosas se empujan entre sí. **Si todos se mezclan lo mismo y solo cambia la pareja, ¿mueren más con el más cercano?**

## Diseño

120 mundos nuevos (semillas 166001 a 166120), como en el 160: parásitos que dejan 20 crías siempre, partidas de 24.000 ticks y toda la población con la misma dosis, que nunca cambia. Cuatro partidas por mundo:

| | La pareja es cualquiera | La pareja es el vivo más cercano |
|---|---|---|
| **Se mezclan en 3 de cada 10 crías** | sí | sí |
| **Se mezclan en todas** | sí | sí |

**La medida** es cuántas víctimas matan los parásitos en toda la partida.

También mido **cuánto se parecen**: qué parte de las instrucciones son iguales, y en el mismo sitio, entre un vivo y su vecino más cercano, y entre ese vivo y otro cualquiera. En el 165 lo daba por supuesto.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (166901 a 166920), que no se usa. En dos se extinguió la población en alguna partida y no cuentan:

| | Muertes, mediana | Se parece al más cercano | Se parece a cualquiera |
|---|---|---|---|
| 3 de cada 10, cualquiera | 4.421 | 56 % | 32 % |
| 3 de cada 10, el más cercano | **10.182** | 59 % | 32 % |
| Todas, cualquiera | 2.413 | 50 % | 33 % |
| Todas, el más cercano | **4.060** | 55 % | 34 % |

Con el más cercano mueren 2,4 veces más si se mezclan en 3 de cada 10 crías (16 de 18 mundos) y 1,6 veces más si se mezclan en todas (15 de 18).

## Criterio

**Validez:** hacen falta 90 mundos con más de un vivo al final de las cuatro partidas. **Control positivo:** se repite el 160. Con cualquiera de pareja, mueren menos si se mezclan en todas las crías que si lo hacen en 3 de cada 10, en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, bilaterales, sobre cuántas veces más mueren en cada mundo, con logaritmos y cambiando signos al azar. Umbral p < 0,025 cada una:

1. **¿Mezclándose en 3 de cada 10 crías?** **Predigo** que mueren más con el más cercano.
2. **¿Mezclándose en todas?** **Predigo** lo mismo.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo. En el 165 el ensayo exageraba; si aquí el segundo efecto fuera la mitad, sería de un 89 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Mezclarse con el vecino protege menos, se mezclen mucho o poco |
| Sí | No | Protege menos si se mezclan poco; mezclándose siempre no lo veo |
| No | Sí | Protege menos solo si se mezclan siempre |
| No | No | No veo que proteja menos, y el 165 necesita otra explicación |

**Sin predicción:** cuánto se parecen los vecinos.

## Límites conocidos

- **Parecerse no demuestra la causa.** Si los vecinos se parecen más y protegen menos, encaja que sea por eso, pero no lo prueba. Haría falta una pareja parecida que no estuviera cerca.
- Los parásitos llegan a cualquier sitio del mundo.
- Las muertes dependen también de cuántas crías nacen. En el ensayo nacen casi las mismas con una pareja que con otra.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 166001 166120 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/166-protege-menos-el-vecino/run.ts
node experiments/166-protege-menos-el-vecino/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 119 de los 120 mundos; pedía 90. **Control positivo:** con cualquiera de pareja, mueren menos mezclándose siempre que en 3 de cada 10 crías en 107 de 119 mundos, p = 3e-20.

1. **¿Mezclándose en 3 de cada 10 crías? Sí.** Con el más cercano mueren 2,5 veces más, con un intervalo del 95 % de 2,1 a 3,0, p = 0,00005. Pasa en 103 de 119 mundos. Predicción cumplida.
2. **¿Mezclándose en todas? Sí.** Mueren 1,8 veces más, de 1,5 a 2,3, p = 0,00005. Pasa en 87 de 119 mundos. Predicción cumplida.

| | Muertes, mediana | Se parece al más cercano | Se parece a cualquiera |
|---|---|---|---|
| 3 de cada 10, cualquiera | 3.854 | 56 % | 33 % |
| 3 de cada 10, el más cercano | **8.693** | 59 % | 30 % |
| Todas, cualquiera | 1.032 | 50 % | 34 % |
| Todas, el más cercano | **1.687** | 57 % | 33 % |

**Lo que miraba sin predicción:** los vecinos se parecen más entre sí que dos cualesquiera en los 119 mundos.

## Conclusión

**Mezclarse con el vecino protege menos.** Con la misma dosis y cambiando solo la pareja, los parásitos matan alrededor del doble. Eso explica lo que se veía en el 165.

**Y los vecinos se parecen casi el doble que dos cualesquiera.** Encaja con que protejan menos por eso: un trozo casi igual al propio apenas cambia a la cría.

**Lo que no prueba:**

- Que la causa sea el parecido. Estar cerca y parecerse van juntos aquí. Para separarlos hace falta una pareja parecida que venga de cualquier sitio.
