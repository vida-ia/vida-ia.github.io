# 141: ¿Basta con ser largo para que la mezcla rompa menos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 140 la mezcla rompía menos los programas que habían crecido sin pagar por la longitud. Pero eran otra evolución, y podían aguantar mejor por otra cosa. Aquí alargo **los mismos programas**, con instrucciones que no hacen nada.

La idea sale de mirar por dentro diez mundos (141931 a 141940): los programas largos usan poco de lo que tienen. En uno donde lo normal eran 254 instrucciones, solo 22 podían llegar a ejecutarse. Un trozo ajeno caería a menudo donde no importa.

## Diseño

300 mundos nuevos (semillas 141001 a 141300), sin parásitos. De cada uno saco tres poblaciones:

- **Cortos:** los programas de un mundo normal, de unas 19 instrucciones.
- **Con relleno:** los mismos, con 120 instrucciones al azar detrás de un salto que las esquiva. Cada programa lleva su propio relleno.
- **Largos:** los de un mundo donde la longitud no se paga, como en el 140.

Cada población juega por separado. **Dos mitades idénticas** comparten mundo durante 3.000 ticks: una mezcla todas sus crías con cualquiera, copiando un trozo en el mismo sitio, y la otra se reproduce sola. La longitud es gratis para todos. Cuatro partidas por población, con mutación.

**La medida:** qué parte de los vivos es de la mitad que se mezcla a los 1.000 ticks, de media en las partidas donde queda alguien.

## Qué he visto antes de lanzar

Un prototipo de 9 mundos (141931 a 141939) y **un ensayo de 19** (141901 a 141919), que no se usan. A los 1.000 ticks, en el ensayo:

| | Cortos | Con relleno | Largos |
|---|---|---|---|
| Parte de los vivos que se mezcla (mediana) | 4,6 % | **31,4 %** | 19,5 % |
| Mundos en que mezclarse gana | 0 de 19 | 2 de 19 | 0 de 19 |

A la mezcla le va mejor con relleno que sin él en **18 de 19 mundos**. Y mejor con relleno que con los largos en 12 de 19, que no es bastante para predecir nada.

## Criterio

**Validez:** hacen falta 240 mundos con las tres poblaciones vivas y alguna partida con vivos en cada una. **Control positivo:** con programas cortos, mezclarse siempre pierde en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿A la mezcla le va mejor con relleno?** **Predigo** que sí, en la mayoría de los mundos.
2. **¿Pierde también con relleno?** **Predigo** que sí: no mezclarse gana en la mayoría.

**Potencia:** con 240 mundos decididos, 93 % si la proporción real es de 62 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Pierde | Ser largo basta para que la mezcla rompa menos, y no para que compense |
| Sí | Gana | Con relleno suficiente, mezclarse compensa incluso sin parásitos |
| Sí | No se ve | Ser largo basta para que rompa menos, y no sé si llega a compensar |
| No se ve | Cualquiera | No veo que la longitud sola ayude; lo del 140 sería por otra cosa |
| Al revés | Cualquiera | El relleno empeora la mezcla |

**Secundarias, sin umbral:** el relleno contra los programas largos de verdad, y lo mismo a los 250, 500 y 3.000 ticks.

## Límites conocidos

- **Parte del efecto es casi obligado.** Si el trozo cae en el relleno, la cría sale como su madre. Es como mezclarse menos a menudo, y no enseña nada sobre combinar piezas buenas.
- El relleno va siempre al final y es de un solo tamaño.
- El salto que lo esquiva puede mutar o perderse en la mezcla, y entonces el relleno sí se ejecuta.
- Sin parásitos. Con ellos, un relleno propio además disfraza (114).

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 141001 141300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/141-relleno-contra-la-mezcla/run.ts
node experiments/141-relleno-contra-la-mezcla/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 299 mundos; pedía 240. **Control positivo:** con programas cortos, mezclarse siempre pierde en 292 de 299.

1. **¿A la mezcla le va mejor con relleno? Sí.** En 294 de 299 mundos, p = 4e-80. Predicción cumplida.
2. **¿Pierde también con relleno? Sí.** No mezclarse gana en 237 de 299, p = 3e-25. Predicción cumplida.

| Mezclando siempre, a los 1.000 ticks | Cortos | Con relleno | Largos |
|---|---|---|---|
| Longitud (mediana) | 18 | 139 | 191 |
| Parte de los vivos que se mezcla (mediana) | 7,6 % | **40,7 %** | 20,4 % |
| Mundos en que mezclarse gana | 7 de 299 | 62 de 299 | 23 de 299 |

**Secundarias, sin umbral:**

- **El relleno protege más que haber crecido.** A la mezcla le va mejor con relleno que con los programas largos en 232 de 299 mundos, aunque los largos tienen más instrucciones.
- **Con el tiempo pierde más.** A los 3.000 ticks los que se mezclan son el 28,3 % con relleno, y en la mediana ya no queda ninguno con los cortos.
- **El 140 se repite:** a la mezcla le va mejor con los largos que con los cortos en 175 de 293.

## Conclusión

**Ser largo basta para que la mezcla rompa menos, y no para que compense.** Los mismos programas, con instrucciones muertas detrás, aguantan mucho mejor un trozo ajeno.

**No es que la mezcla funcione mejor: es que hace menos.** Si el trozo cae en el relleno, no cambia nada. Mezclarse deja de hacer daño, y nada de aquí dice que aporte algo.

**Lo que no prueba:**

- Por qué los programas que crecieron solos aguantan peor que los rellenados. Quizá porque lo que sí usan está más repartido, pero no lo he medido.
- Que en la naturaleza las partes del genoma que no se usan estén para eso.
