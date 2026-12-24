# 048: ¿Qué parte del mundo lleno cambia al ganador?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

Los descendientes del tick 400.000 ganan a sus antepasados del 25.000 casi siempre en un mundo lleno (046 y 047) y bastante menos en uno vacío. Los dos duelos se diferenciaban en tres cosas a la vez: cuántos empiezan, si hay comida repartida antes y cuánto duran. ¿Cuál importa?

## Diseño

No se evoluciona nada nuevo. Se usan las poblaciones guardadas de los 90 mundos del 045 y los 60 del 047: 150 parejas de 400.000 contra 25.000. En cada una se hacen los duelos con todas las combinaciones, sin mutación:

| Factor | Como en el vacío | Como en el lleno |
|---|---|---|
| Gente al empezar | 50 de cada población | 600 de cada población |
| Comida repartida antes | Sí, 10 por casilla | No |
| Duración | 1.000 ticks | 3.000 ticks |

Cada combinación es la media de 8 duelos. La duración se lee dentro del mismo duelo, que también se mira en los ticks 125, 250, 500 y 2.000.

## Criterio

**Validez:** al menos 100 mundos con todas las combinaciones, y que la de poca gente, comida y 1.000 ticks repita exactamente los números del 045 y el 047.

La medida es la parte de los supervivientes que desciende de la población de 400.000. Para cada factor, en cada mundo: media de las cuatro combinaciones "como en el lleno" menos media de las otras cuatro. Tres pruebas binomiales sobre el signo, bilaterales, umbral p < 0,0167 cada una:

1. **Gente. Predigo** que empezar con muchos favorece a los descendientes.
2. **Comida. Predigo** que quitar la comida inicial los favorece.
3. **Duración. Predigo** que alargar el duelo los favorece.

La explicación del 046, que unos colonizan mejor y otros compiten mejor, exige la 1. Si la 1 falla, esa explicación queda refutada y hay que corregir el 046 y el 047.

**Descriptivo:** el tamaño de cada efecto, las ocho combinaciones y cómo cambia el reparto con el tiempo. Si la explicación es buena, con poca gente los descendientes deberían ir peor al principio y recuperarse al llenarse el mundo.

## Límites conocidos

- De estas parejas ya se conocen los dos extremos: poca gente, comida y 1.000 ticks, y mucha gente, sin comida y 3.000 con mutación. Lo nuevo es a qué se debe la diferencia.
- 1.200 individuos con comida repartida la gastan en pocos ticks: el efecto de la comida puede depender de cuántos empiezan.
- Cuando un lado ya ha ganado del todo, ningún factor puede moverlo más. Esos mundos empatan y no cuentan.

## Ejecución

```sh
(seq 45001 45090; seq 47001 47060) | xargs -P 3 -L 1 node --max-old-space-size=256 experiments/048-que-cambia-al-ganador/run.ts
node experiments/048-que-cambia-al-ganador/analyze.ts
```

## Resultados

Ejecutado el 2026-12-24. Datos en `results.json`.

**Validez:** se cumple. Los 150 mundos tienen todas las combinaciones y el duelo ya conocido sale idéntico en los 150.

| Factor | Mundos donde favorece a los descendientes | Efecto medio | p |
|---|---|---|---|
| Mucha gente | 82 de 148 | +0,127 | 0,22 |
| Sin comida inicial | 57 de 148 | −0,007 | 0,006, al revés de lo previsto |
| Más duración | 146 de 148 | +0,093 | 6 × 10⁻⁴¹ |

Mundos de 150 donde ganan los descendientes, con comida inicial:

| Tick | Empiezan 50 y 50 | Empiezan 600 y 600 |
|---|---|---|
| 125 | 81 | 145 |
| 500 | 97 | 146 |
| 1.000 | 110 | 147 |
| 3.000 | 127 | 150 |

Sin comida inicial los números son casi los mismos.

## Conclusión

**Falla la predicción de la gente, la que sostenía mi explicación.** Según el criterio escrito, queda refutado que las poblaciones paguen con peor colonización lo que ganan en mundos llenos. Hay que corregir el 046 y el 047.

**Lo que decide es el tiempo.** Cuanto más dura el duelo, más ganan los descendientes, empiecen como empiecen. La comida inicial da casi igual: su efecto es menor de un punto y va al revés de lo que dije.

### Visto después, sin haberlo predicho

- **La prueba estaba mal pensada para mundos ya decididos.** Un mundo que pasa de 0,999 a 0,998 cuenta tanto como uno que pasa de 0,1 a 0,9. Por eso la media es grande y el recuento no. En el tick 1.000, llenar el mundo cambia el ganador en 37 mundos y siempre a favor de los descendientes. La gente sí influye, pero no de la forma general que predije.
- **Con poca gente no hay una dirección, hay extremos.** En el tick 125 los descendientes ganan en 81 de 150, casi a cara o cruz. Pero en 31 mundos tienen menos del 10 %, con 8 duelos por mundo: ahí colonizan mucho peor. En otros 60 pasan del 70 %.
- **Se recuperan.** En los 40 mundos donde van peor en el tick 500 pasan del 13 % al 61 % en el 3.000.

**Explicación nueva, por comprobar:** colonizar no empeora como precio de competir. En un mundo siempre lleno nadie coloniza, así que esa capacidad cambia sin que la selección la empuje, a veces a mejor y a veces a peor.
