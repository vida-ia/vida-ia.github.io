# 174: ¿Se salvan las víctimas si sus crías nacen lejos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Los parásitos de barrio son peligrosos porque sus crías nacen donde murió la víctima (173), que es donde suele estar su familia. Esta es la pregunta espejo: **¿y si son las crías de las víctimas las que nacen lejos?**

En biología es una idea conocida, la de Janzen y Connell: a una semilla le conviene caer lejos del árbol madre, porque junto a él están los enemigos que ya lo atacan.

## Diseño

300 mundos nuevos (semillas 174001 a 174300), como en el 173: nadie se mezcla nunca, partidas de 8.000 ticks y parásitos de barrio, que dejan 20 crías donde murió la víctima y se mueven una casilla por tick como mucho. Cuatro partidas por mundo:

| | Con parásitos de barrio | Sin parásitos |
|---|---|---|
| **Las crías nacen junto a su madre,** como siempre | sí | sí |
| **Las crías nacen en una casilla libre al azar** | sí | sí |

En los dos casos la madre necesita tener libre la casilla de al lado para poder criar. Así solo cambia dónde aparece la cría, no cuándo puede nacer.

**Nuevo en el código:** `bornAnywhere`, apagado por defecto y con su prueba automática. Lo anterior sigue saliendo idéntico.

**Las medidas** son si la población se extingue y cuántas víctimas matan los parásitos.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (174901 a 174920), que no se usa:

| | Extinguidas, de 20 |
|---|---|
| Junto a la madre, con parásitos | **10** |
| Lejos, con parásitos | **0** |
| Junto a la madre, sin parásitos | 0 |
| Lejos, sin parásitos | 0 |

**Algo que no esperaba:** en los 10 mundos donde las dos poblaciones con parásitos siguen vivas, mueren más víctimas cuando las crías nacen lejos. Son 1,6 veces más, con un intervalo del 95 % de 1,04 a 2,9, y pasa en 8 de 10.

## Criterio

**Validez:** hacen falta 270 mundos con población al empezar. **Control positivo:** con las crías junto a la madre, se extinguen más con parásitos que sin ellos, con p < 0,05, mirando los mundos donde se extingue solo una de las dos.

Dos pruebas principales, bilaterales, umbral p < 0,025 cada una:

1. **¿Evita el final nacer lejos?** Con parásitos, junto a la madre contra lejos, igual que el control. **Predigo** que se extinguen menos naciendo lejos.
2. **¿Ahorra muertes?** Solo en los mundos donde las dos poblaciones siguen vivas, cuántas veces más mueren, con logaritmos y cambiando signos al azar. **Predigo** que no las ahorra: mueren más naciendo lejos.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo. Si el segundo fuera la mitad, alrededor de un 90 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Separarse evita el final a cambio de más muertes repartidas |
| Sí | No | Separarse evita el final, y no veo que cueste más muertes |
| No | Sí | Separarse solo trae más muertes |
| No | No | No veo que importe dónde nacen las crías |

**Sin predicción:** si nacer lejos hace daño sin parásitos.

## Límites conocidos

- **La segunda prueba compara solo supervivientes.** Los mundos donde la población de siempre se extingue quedan fuera, y quizá son los de parásitos más peligrosos. Lo que salga vale para los mundos en que aguantan las dos.
- Toda la población nace igual. No dice si a una madre le conviene mandar lejos a sus crías cuando las demás no lo hacen.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 174001 174300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/174-crias-que-se-van-lejos/run.ts
node experiments/174-crias-que-se-van-lejos/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 270. **Control positivo:** con las crías junto a la madre se extinguen 158 poblaciones con parásitos y ninguna sin ellos, p = 5e-48.

| | Extinguidas, de 300 | Muertes si sobreviven, mediana |
|---|---|---|
| Junto a la madre, con parásitos | **158** | 34.178 |
| Lejos, con parásitos | **0** | 53.488 |
| Junto a la madre, sin parásitos | 0 | 0 |
| Lejos, sin parásitos | 0 | 0 |

1. **¿Evita el final nacer lejos? Sí, siempre.** En 158 mundos se extingue solo la población cuyas crías nacen junto a la madre, y en ninguno solo la otra, p = 5e-48. Predicción cumplida.
2. **¿Ahorra muertes? No, cuesta más.** En los 142 mundos donde aguantan las dos mueren 1,25 veces más naciendo lejos, con un intervalo del 95 % de 1,09 a 1,43, p = 0,002. Pasa en 83 de 142. Predicción cumplida.

**El ensayo exageraba la segunda:** daba 1,6 veces.

**Lo que miraba sin predicción:** sin parásitos no se extingue ninguna población, nazcan donde nazcan.

## Conclusión

**Separar a la familia evita el final.** Los parásitos siguen ahí y matan incluso algo más, pero repartidos: ya no acaban con todos.

**Encaja con el 173.** Basta con romper el encuentro por un lado, que nazcan lejos los parásitos o que nazcan lejos las víctimas, para que casi ninguna población se extinga.

**Lo que no prueba:**

- Que a una madre le convenga mandar lejos a sus crías. Aquí lo hacían todas, y en esta serie lo bueno para todos no siempre ha convenido a quien lo hace (168 y 170).
