# 167: ¿Protege menos porque se parecen?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mezclarse con el vecino protege menos que con cualquiera (166), y los vecinos se parecen más. Pero estar cerca y parecerse iban juntos. **Si la pareja viene de cualquier sitio y solo cambia cuánto se parece, ¿cambian las muertes?**

## Diseño

160 mundos nuevos (semillas 167001 a 167160), como en el 166: parásitos que dejan 20 crías siempre, partidas de 24.000 ticks y toda la población mezclándose en 3 de cada 10 crías.

En cada mezcla la madre se encuentra con tres vivos de cualquier parte del mundo y se queda con uno. Tres partidas por mundo:

- **Cualquiera:** el primero que encuentra.
- **El más parecido** de los tres.
- **El menos parecido** de los tres.

Parecerse es tener las mismas instrucciones en el mismo sitio. Buscar pareja no cuesta nada.

**La medida** es cuántas víctimas matan los parásitos en toda la partida.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (167901 a 167920), que no se usa:

| La pareja es… | Cuánto se parece | Muertes, mediana | Muertes frente a cualquiera |
|---|---|---|---|
| cualquiera | 32 % | 1.412 | – |
| el más parecido de tres | 54 % | **16.159** | 8,8 veces, más en 19 de 20 mundos |
| el menos parecido de tres | 13 % | 1.024 | 0,7 veces, más en 5 de 20 |

## Criterio

**Validez:** hacen falta 120 mundos con más de un vivo al final de las tres partidas. **Comprobación:** las parejas elegidas se parecen más, y menos, que una cualquiera, en la mayoría de los mundos, con p < 0,05 las dos. Que esta medida detecta un efecto de la pareja en estas condiciones ya se vio en el 166.

Dos pruebas principales, bilaterales, sobre cuántas veces más mueren en cada mundo, con logaritmos y cambiando signos al azar. Umbral p < 0,025 cada una:

1. **¿Con el más parecido?** **Predigo** que mueren más que con cualquiera.
2. **¿Con el menos parecido?** **Predigo** que mueren menos que con cualquiera.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo. Si el segundo fuera la mitad, un 80 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | El parecido importa por sí solo: cuanto más distinta la pareja, menos muertes |
| Sí | No | Una pareja parecida protege menos; buscar la más distinta no veo que añada nada |
| No | Sí | Solo ayuda buscar la más distinta |
| No | No | No veo que importe el parecido, y lo del vecino sería por otra cosa |

## Límites conocidos

- Elegir siempre al parecido, además de cambiar poco a cada cría, puede separar a la población en grupos de casi iguales. Los dos efectos van juntos aquí.
- No dice si a cada uno le conviene elegir así. Aquí todos eligen igual.
- Un solo grado de elección, uno de tres.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 167001 167160 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/167-por-parecerse/run.ts
node experiments/167-por-parecerse/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 157 de los 160 mundos; pedía 120. **Comprobación:** las parejas elegidas se parecen más, y menos, que una cualquiera en 156 de 157 mundos, p = 2e-45 en los dos casos.

1. **¿Con el más parecido? Sí.** Mueren 5,4 veces más que con cualquiera, con un intervalo del 95 % de 4,6 a 6,2, p = 0,00005. Pasa en 152 de 157 mundos. Predicción cumplida.
2. **¿Con el menos parecido? Sí.** Mueren 0,53 veces lo que con cualquiera, casi la mitad, con un intervalo de 0,47 a 0,60, p = 0,00005. Mueren más solo en 28 de 157. Predicción cumplida.

| La pareja es… | Cuánto se parece | Muertes, mediana | Muertes frente a cualquiera |
|---|---|---|---|
| cualquiera | 33 % | 4.684 | – |
| el más parecido de tres | 54 % | **27.102** | 5,4 veces |
| el menos parecido de tres | 12 % | **2.519** | 0,53 veces |

## Conclusión

**El parecido importa por sí solo.** Sin cambiar cuánto se mezclan ni de dónde viene la pareja, cuanto más distinta es, menos matan los parásitos. Por eso puede proteger menos el vecino (166).

**Elegir al parecido sale peor que mezclarse con el vecino,** que solo multiplicaba las muertes por 2,5, aunque los dos se parecen más o menos lo mismo a la madre. Son experimentos distintos y no los he comparado directamente. Quizá elegir siempre al parecido separe a la población en grupos de casi iguales.

**Que proteja a todos no quiere decir que le convenga a cada uno.** En el 137, los que buscaban al más distinto perdían contra los que no elegían, también con parásitos. Allí elegían entre diez y se mezclaban menos, así que falta verlo en estas mismas condiciones.

**Lo que no prueba:**

- Que lo del vecino sea solo por el parecido.
