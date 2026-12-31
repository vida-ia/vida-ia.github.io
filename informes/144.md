# 144: ¿Se vuelven más dañinos los parásitos si pueden evolucionar?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Hasta ahora la agresividad de mis parásitos la elegía yo. Aquí la heredan. Dejar más crías en cada víctima ayuda a quien las deja, pero puede acabar con las víctimas que necesitan todos. ¿Suben sin parar? ¿Se contienen si solo pueden caer cerca, donde agotan a sus propios vecinos? En los modelos teóricos, vivir en vecindad suele favorecer a los parásitos prudentes.

## Diseño

300 mundos nuevos (semillas 144001 a 144300). Las víctimas son los programas de un mundo adaptado durante 65.000 ticks, con un solo padre. En cada partida evolucionan junto a los parásitos durante 8.000 ticks. Cuatro partidas de cada tipo.

**Cada parásito hereda cuántas crías deja** en una víctima. Al principio son cinco. En una de cada veinte crías, ese número sube o baja uno, igual de a menudo. Llegan pocos parásitos de fuera (5 de cada 100 ticks), con el número de uno de los que ya hay, o de los últimos que hubo.

- **En cualquier sitio:** cada tick caen en una casilla al azar del mundo.
- **Cerca:** cada tick se mueven una casilla como mucho, y las crías nacen donde murió la víctima.
- **Marca:** el control. El número se hereda y cambia igual, pero **no hace nada**: todos dejan cinco crías. Si sube, es por azar o por cómo lo mido. Hay una versión para cada forma de caer.

**La medida:** el número medio que heredan los parásitos vivos a los 8.000 ticks, de media en las cuatro partidas. Si no queda ninguno, el de los últimos que hubo.

## Qué he visto antes de lanzar

Prototipos con versiones anteriores del código (13 mundos) y **un ensayo de 20** (144901 a 144920) con el definitivo, que no se usan. A los 8.000 ticks, medianas del ensayo:

| | Crías que heredan | Víctimas vivas | Víctimas muertas en total |
|---|---|---|---|
| En cualquier sitio | **9,2** | 805 | 13.677 |
| Cerca | **9,0** | 784 | 12.369 |
| Marca, en cualquier sitio | 4,9 | 836 | 10.038 |
| Marca, cerca | 5,0 | 836 | 7.991 |

- El número sube más que la marca en los 20 mundos.
- Sube más cayendo en cualquier sitio que cerca en 13 de 20.
- Con parásitos que evolucionan quedan menos víctimas que con la marca en 15 de 20.

## Criterio

**Validez:** hacen falta 240 mundos con víctimas al empezar. **No tengo un control positivo aparte:** la medida es contar el número que lleva cada parásito, y que ese número hace lo que dice lo comprueban las pruebas automáticas. El control es la marca.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **¿Sube?** Cayendo en cualquier sitio, el número contra la marca. **Predigo** que es mayor en la mayoría.
2. **¿Se contienen si caen cerca?** En cualquier sitio contra cerca. **Predigo** que sube más en cualquier sitio en la mayoría, con poca diferencia. Si no sale, una prueba de equivalencia dirá si la diferencia, de haberla, es menor de 60 mundos de cada 100.
3. **¿Hacen más daño?** Víctimas vivas con la marca contra con parásitos que evolucionan, en cualquier sitio. **Predigo** que quedan menos con los que evolucionan en la mayoría.

**Potencia:** con 300 mundos decididos, 96 % si la proporción real es de 62 de cada 100 y 84 % si es de 60. Para afirmar que no hay diferencia, 82 % si de verdad es la mitad.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | En cualquier sitio, más | Se vuelven más agresivos, y algo menos si solo caen cerca |
| Sí | Equivalentes | Se vuelven más agresivos, y vivir en vecindad no los contiene |
| Sí | Cerca, más | Se vuelven más agresivos, y más aún en vecindad, al revés que en los modelos |
| Sí | No se sabe | Se vuelven más agresivos, y no sé si el sitio importa |
| No se ve | Cualquiera | No veo que la selección los haga más agresivos |

La tercera se lee aparte: dice si eso lo pagan las víctimas.

**Secundarias, sin umbral:** si la marca sube tanto como baja, las otras pruebas para los que caen cerca, las víctimas muertas, y lo mismo a los 1.000, 2.000 y 4.000 ticks.

## Límites conocidos

- **Dejar más crías no tiene ningún precio directo.** En la naturaleza suele tenerlo, por ejemplo matar antes de poder contagiar. Aquí entrar siempre mata.
- A los 8.000 ticks el número puede seguir subiendo. No mido dónde pararía.
- «Cerca» es una sola distancia, y en su vida un parásito puede alejarse bastante paso a paso.
- Las víctimas también evolucionan, y los que llegan de fuera evitan que los parásitos desaparezcan para siempre.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 144001 144300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/144-cada-vez-peores/run.ts
node experiments/144-cada-vez-peores/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 240. En cada prueba hay un empate exacto.

1. **¿Sube? Sí.** El número acaba más alto que la marca en 297 de 299 mundos, p = 9e-86. Predicción cumplida.
2. **¿Se contienen si caen cerca? Algo.** Sube más cayendo en cualquier sitio en 210 de 299, p = 2e-12. Predicción cumplida.
3. **¿Hacen más daño? Sí.** Quedan menos víctimas vivas que con la marca en 251 de 299, p = 3e-34. Predicción cumplida.

| A los 8.000 ticks (medianas) | Crías que heredan | Víctimas vivas | Víctimas muertas en total |
|---|---|---|---|
| En cualquier sitio | **9,6** | 797 | 13.696 |
| Cerca | **9,0** | 803 | 11.340 |
| Marca, en cualquier sitio | 4,8 | 840 | 9.684 |
| Marca, cerca | 5,0 | 842 | 8.211 |

**Sube sin frenarse a la vista:** 5,6 crías a los 1.000 ticks, 6,4 a los 2.000, 7,7 a los 4.000 y 9,6 a los 8.000.

**Secundarias, sin umbral:** los que caen cerca también suben más que su marca, en 297 de 300 mundos. La marca no sube: la de cualquier sitio acaba por encima de cinco en 130 de 299 y la de cerca en 153 de 300.

## Conclusión

**Si pueden evolucionar, los parásitos se vuelven más dañinos.** A cada uno le conviene dejar más crías, aunque eso deje menos víctimas para todos.

**La vecindad los contiene, pero poco:** 9,0 crías en vez de 9,6. Va en la dirección que dicen los modelos, y es mucho menos de lo que yo habría imaginado.

**El daño es modesto.** Matan un 41 % más que con la marca y quedan solo un 5 % menos de víctimas vivas, porque las que mueren dejan sitio y comida a otras.

**Lo que no prueba:**

- Que suban sin fin. A los 8.000 ticks no se habían frenado, y no miré más allá.
- Que en la naturaleza los parásitos siempre vayan a peor. Aquí dejar más crías no cuesta nada, y ese precio es lo que suele frenarlos.
