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
