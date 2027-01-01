# 170: ¿Y si solo se evita a los casi iguales?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Buscar a la pareja más distinta protege a todos (167), pero sus hijos crían peor (169) y quien lo hace pierde el sitio (168). Hay una costumbre más suave: rechazar solo a los casi iguales y quedarse con cualquiera de los demás. En el 138 le convenía un poco a quien la tenía. **¿Hace las dos cosas a la vez, proteger a todos y compensar a quien la tiene?**

## Diseño

300 mundos nuevos (semillas 170001 a 170300), en las condiciones del 167 y el 168: parásitos que dejan 20 crías, todos se mezclan en 3 de cada 10 crías y cada madre puede encontrarse con tres vivos de cualquier sitio.

- **Evitar parientes:** se queda con el primero que tenga menos de tres cuartas partes de las instrucciones iguales a las suyas. Si no hay ninguno, con el primero.
- **No elegir:** se queda con el primero.

Por mundo:

- **Todos igual:** una partida de 24.000 ticks en que todos evitan parientes y otra en que nadie elige. Mido las muertes por parásitos.
- **Mezclados:** cuatro partidas de 8.000 ticks en que dos mitades idénticas comparten mundo, una con cada costumbre. Mido qué parte de los vivos evita parientes a los 1.000 ticks, como en el 138.

## Qué he visto antes de lanzar

**Un ensayo de 40 mundos** (170901 a 170940), que no se usa. Cuentan 38:

- **Muertes si todos evitan parientes:** 0,84 veces las de no elegir, con un intervalo del 95 % de 0,68 a 1,03.
- **Mitades a los 1.000 ticks:** los que evitan parientes son el 52,3 % de los vivos, con un intervalo de 48,8 a 56,1.

**El ensayo no basta para saber el sentido de ninguno de los dos.** Mis predicciones se apoyan también en lo anterior: en el 167, cuanto más distinta la pareja, menos muertes; en el 138, con otros mundos, evitar parientes ganaba por poco.

## Criterio

**Validez:** hacen falta 240 mundos con vivos al final de las dos partidas de una sola costumbre y a los 1.000 ticks en alguna de las mezcladas. **Que las medidas detectan efectos conocidos** en estas condiciones se vio en el 167, con las muertes, y en el 168, con las mitades. Aquí no hay un control positivo propio.

Dos pruebas principales, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **¿Protege a todos?** Comparo cuántas veces más mueren, con logaritmos. **Predigo** que mueren menos si todos evitan parientes.
2. **¿Le compensa a quien lo hace?** **Predigo** que a los 1.000 ticks son más de la mitad.

**Potencia:** un 98 % para la primera y un 87 % para la segunda con efectos como los del ensayo. Con la mitad, un 52 % y un 28 %. Un efecto muy pequeño se me puede escapar, y no verlo no querrá decir que no exista.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Lo bueno para todos y lo bueno para cada uno coinciden en esta costumbre suave |
| Sí | No | Protege a todos, y no veo que le compense a quien lo hace |
| No | Sí | Le compensa a quien lo hace, y no veo que proteja a todos |
| No | No | No veo ninguna de las dos cosas |

**Sin predicción:** qué pasa en las partidas mezcladas a los 3.000 y 8.000 ticks.

## Límites conocidos

- Dos cualesquiera comparten de media un tercio de las instrucciones, así que casi nunca hay parientes que rechazar. Por eso el efecto tiene que ser pequeño.
- Un solo corte, tres cuartas partes.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 170001 170300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/170-solo-evitar-parientes/run.ts
node experiments/170-solo-evitar-parientes/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 296 de los 300 mundos; pedía 240.

1. **¿Protege a todos? Sí, un poco.** Si todos evitan parientes mueren 0,87 veces lo que sin elegir, con un intervalo del 95 % de 0,80 a 0,96, p = 0,006. Mueren más en 131 de 296 mundos. Predicción cumplida.
2. **¿Le compensa a quien lo hace? No lo veo.** A los 1.000 ticks son el 50,7 % de los vivos, con un intervalo de 49,6 a 51,9, p = 0,21. Predicción no cumplida.

| Mundos mezclados, ticks | 1.000 | 3.000 | 8.000 |
|---|---|---|---|
| Parte que evita parientes | 50,7 % | 51,7 % | 49,2 % |
| Intervalo del 95 % | 49,6 a 51,9 | 50,1 a 53,3 | 47,0 a 51,4 |

**Lo que miraba sin predicción:** a los 3.000 ticks el intervalo queda por encima de la mitad por muy poco, y a los 8.000 ya no. No lo cuento como señal.

## Conclusión

**Evitar solo a los casi iguales protege un poco a todos, y no veo que le compense a quien lo hace.** Si hay ventaja, es pequeña: el intervalo no llega a los 2 puntos.

**Tampoco le sale caro,** al contrario que buscar al más distinto, que bajaba al 26 % en 3.000 ticks (168). Es la primera de estas costumbres que protege sin un precio claro.

**No repite el 138, pero tampoco lo contradice con claridad.** Allí esa ventaja era del 51,6 % de los vivos, en la mediana, con parásitos menos agresivos y menos mezcla. Cabe casi entera en este intervalo.

**Lo que no prueba:**

- Que la ventaja sea cero. Con un efecto así de pequeño este experimento podía no verla, y ya lo avisaba.
