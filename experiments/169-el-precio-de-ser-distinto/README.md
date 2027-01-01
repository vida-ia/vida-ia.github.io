# 169: ¿Crían menos los hijos de padres muy distintos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mezclarse con el menos parecido protege a todos de los parásitos (167), pero quien lo hace pierde el sitio (168). Desde el 137 supongo por qué: un trozo de alguien muy distinto encaja peor y el hijo sale defectuoso. Nunca lo he medido. **¿Crían menos los hijos de parejas distintas, y más los de parejas parecidas?**

## Diseño

100 mundos nuevos (semillas 169001 a 169100), **sin parásitos**, para que solo cuente lo bien que funciona cada hijo. Como en el 168: todos se mezclan en 3 de cada 10 crías, cada madre se encuentra con tres vivos de cualquier sitio y dos mitades idénticas comparten mundo. Dos tipos de partida, con dos partidas de cada tipo:

- **El menos parecido** de los tres, contra quedarse con el primero.
- **El más parecido** de los tres, contra quedarse con el primero.

Sigo a todas las crías que nacen en los primeros 1.000 ticks hasta el tick 4.000.

**La medida** es qué parte de las crías mezcladas llega a tener crías propias. Comparo las dos mitades dentro de la misma partida.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (169901 a 169920), que no se usa. Parte de las crías que llega a criar:

| La madre se queda con… | Crías mezcladas | Crías sin mezclar |
|---|---|---|
| el menos parecido | **39,2 %** | 46,5 % |
| el primero, en esas partidas | 42,2 % | 46,9 % |
| el más parecido | **44,6 %** | 46,4 % |
| el primero, en esas partidas | 41,9 % | 45,7 % |

Con el menos parecido crían menos que con el primero en los 20 mundos. Con el más parecido, más en 19 de 20.

## Criterio

**Validez:** hacen falta 80 mundos con al menos 200 crías en cada uno de los ocho grupos. **Control positivo:** entre los que se quedan con el primero, las crías mezcladas crían menos que las demás en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, bilaterales, sobre la diferencia media en la parte de crías mezcladas que llega a criar, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **¿Con el menos parecido?** **Predigo** que crían menos que las de quedarse con el primero.
2. **¿Con el más parecido?** **Predigo** que crían más.

**Potencia:** más del 99 % para las dos, incluso si los efectos fueran la mitad que en el ensayo.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Cuanto más distinta la pareja, peor funciona el hijo: ese es un precio de la protección |
| Sí | No | Lo muy distinto sale caro, y lo parecido no veo que mejore |
| No | Sí | Lo parecido ayuda, y lo distinto no veo que dañe |
| No | No | El precio que vi en el 168 no está aquí |

**Sin predicción:** la misma diferencia en las crías sin mezclar. En el ensayo es mucho menor, de medio punto más o menos, en el mismo sentido.

## Límites conocidos

- Que crías de un tipo críen menos no demuestra que eso explique toda la pérdida del 168. Aquí no calculo cuánto explica.
- No miro por qué falla cada hijo.
- Las crías que nacen y mueren dentro del mismo tick no se cuentan.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 169001 169100 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/169-el-precio-de-ser-distinto/run.ts
node experiments/169-el-precio-de-ser-distinto/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 100 mundos; pedía 80. **Control positivo:** entre los que se quedan con el primero, las crías mezcladas crían menos que las demás en los 100 mundos, p = 2e-30.

1. **¿Con el menos parecido? Crían menos.** Son 3,0 puntos menos, con un intervalo del 95 % de 2,5 a 3,4, p = 0,00005. Pasa en 96 de 100 mundos. Predicción cumplida.
2. **¿Con el más parecido? Crían más.** Son 2,5 puntos más, de 2,1 a 3,0, p = 0,00005. Pasa en 88 de 100 mundos. Predicción cumplida.

| La madre se queda con… | Crías mezcladas que crían | Crías sin mezclar que crían |
|---|---|---|
| el menos parecido | **39,9 %** | 47,0 % |
| el primero, en esas partidas | 42,9 % | 47,4 % |
| el más parecido | **45,1 %** | 46,9 % |
| el primero, en esas partidas | 42,5 % | 46,8 % |

**Lo que miraba sin predicción:** en las crías sin mezclar casi no hay diferencia. Con el menos parecido son 0,4 puntos menos, de 0,2 a 0,6. Con el más parecido, 0,1 más, y no la distingo de cero.

## Conclusión

**Cuanto más distinta la pareja, peor le va al hijo.** Ese es un precio de la protección: lo que despista al parásito también estropea a veces el programa.

**Es un precio pequeño por cría, pero se paga en cada generación.** Podría bastar para explicar que los que buscan al distinto pierdan el sitio en el 168, pero no lo he calculado.

**Lo que no prueba:**

- Qué se rompe en los hijos que no crían.
- Que sea la única razón de lo que pasa en el 168.
