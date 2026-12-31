# 142: ¿Compensa mezclarse si los programas son largos y ya tienen costumbre?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Sin parásitos, mezclarse siempre aquí pierde. Dos cosas lo suavizan: ser largo (140 y 141) y haber evolucionado mezclándose (059). Nunca las he juntado. ¿Llega entonces a compensar? Y si a los programas se les deja sitio de sobra, ¿se ordenan de forma que la mezcla no los rompa?

## Diseño

300 mundos nuevos (semillas 142001 a 142300), sin parásitos y sin pagar por la longitud. Cada uno empieza igual y a los 25.000 ticks, cuando cambia la comida, se divide en dos historias de 40.000 ticks:

- **Con costumbre:** todas las crías se mezclan con cualquiera del mundo.
- **Sin costumbre:** todos se reproducen solos.

Después, cada población juega por separado. **Dos mitades idénticas** comparten mundo durante 3.000 ticks: una mezcla todas sus crías y la otra se reproduce sola. Cuatro partidas por población, con mutación.

**Las medidas:** qué parte de los vivos es de la mitad que se mezcla a los 1.000 ticks, de media en las partidas donde queda alguien. Y cuántas instrucciones de cada programa **podrían llegar a ejecutarse**, siguiendo todos sus saltos; de cada población cojo la mediana.

## Qué he visto antes de lanzar

Un prototipo de 7 mundos (142931 a 142937) y **un ensayo de 24** (142901 a 142924), que no se usan. En el ensayo:

| | Sin costumbre | Con costumbre |
|---|---|---|
| Parte de los vivos que se mezcla (mediana) | 24,3 % | **41,0 %** |
| Mundos en que mezclarse gana | 0 de 24 | 7 de 24 |
| Longitud (mediana) | 189,5 | 241 |
| Instrucciones que podrían ejecutarse (mediana) | 30 | **19,5** |

A la mezcla le va mejor con costumbre en 20 de 24 mundos. Y la parte que podría ejecutarse es menor con costumbre en 15, mayor en 7 e igual en 2. **Esta última medida la convertí en prueba después de ver que apuntaba a algo.**

## Criterio

**Validez:** hacen falta 240 mundos con las dos poblaciones vivas y alguna partida con vivos en cada una. **Control positivo:** sin costumbre, mezclarse siempre pierde en la mayoría de los mundos, con p < 0,05.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **¿A la mezcla le va mejor con costumbre?** **Predigo** que sí, en la mayoría de los mundos.
2. **¿Pierde también con costumbre?** **Predigo** que sí: no mezclarse gana en la mayoría.
3. **¿Se encoge la parte viva?** **Predigo** que con costumbre hay menos instrucciones que podrían ejecutarse, en la mayoría.

**Potencia:** con 240 mundos decididos, 89 % si la proporción real es de 62 de cada 100 y 98 % si es de 65.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Pierde | La costumbre ayuda también a los largos, y ni así compensa sin parásitos |
| Sí | Gana | Programas largos y con costumbre: ahí mezclarse compensa sin parásitos |
| Sí | No se ve | Ayuda, y no sé si llega a compensar |
| No se ve | Cualquiera | No veo que la costumbre ayude a los largos |

La tercera se lee aparte. Si sale, los programas que se mezclan evolucionan hacia una parte viva más pequeña, que es más difícil de romper.

**Secundarias, sin umbral:** longitud, qué parte del programa está viva, cuánto se parecen, cuántos viven, y las partidas a los 250, 500 y 3.000 ticks.

## Límites conocidos

- Que una instrucción pueda ejecutarse no quiere decir que se ejecute ni que importe. La medida cuenta de más.
- Si la parte viva se encoge, no prueba que por eso aguanten mejor.
- Muchos programas chocan con el máximo de 256 instrucciones.
- Son 40.000 ticks. Con más tiempo podría cambiar.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 142001 142300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/142-costumbre-y-longitud/run.ts
node experiments/142-costumbre-y-longitud/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 240. **Control positivo:** sin costumbre, mezclarse siempre pierde en 281 de 300.

1. **¿A la mezcla le va mejor con costumbre? Sí.** En 240 de 300 mundos, p = 1e-26. Predicción cumplida.
2. **¿Pierde también con costumbre? Sí.** No mezclarse gana en 219 de 300, p = 8e-16. Predicción cumplida.
3. **¿Se encoge la parte viva? Sí.** Con costumbre hay menos instrucciones que podrían ejecutarse en 195 de 277 mundos, p = 9e-12. Hay 23 empates. Predicción cumplida.

| | Sin costumbre | Con costumbre |
|---|---|---|
| Parte de los vivos que se mezcla, a los 1.000 ticks (mediana) | 21,5 % | **43,9 %** |
| Mundos en que mezclarse gana | 19 de 300 | 81 de 300 |
| Longitud (mediana) | 183,5 | 239 |
| Instrucciones que podrían ejecutarse (mediana) | 28 | **20** |
| Parte del programa que podría ejecutarse (mediana) | 58 % | 32 % |

**Secundarias, sin umbral:**

- **Con el tiempo pierde más.** A los 3.000 ticks, los que se mezclan son el 32,0 % con costumbre y el 2,8 % sin ella.
- **No viven más.** Las dos poblaciones tienen el mismo tamaño.
- **No es por parecerse más.** Los que tienen costumbre comparten entre sí el 11 % de las instrucciones, y los otros el 14 %.

## Conclusión

**Ni con programas largos ni con costumbre compensa mezclarse sin parásitos.** Es lo más cerca que ha estado, y sigue perdiendo en casi tres de cada cuatro mundos.

**Pero los programas que se mezclan se ordenan distinto.** Acaban con una parte viva más pequeña y más relleno alrededor. Encaja con que la mezcla castigue a los que tienen muchas piezas que romper.

**Lo que no prueba:**

- Que se encoja *para* aguantar la mezcla, ni que por eso aguanten mejor. Van juntas las dos cosas y no he separado una de otra.
- Que esa parte viva haga lo mismo con menos. Cuento lo que podría ejecutarse, no lo que se ejecuta.
