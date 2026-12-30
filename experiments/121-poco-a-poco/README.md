# 121: ¿Hay un umbral para alargarse, o es poco a poco?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos que dejan 20 crías en cada víctima los programas se alargan mucho; con los que dejan 3, no lo vi (120). ¿Qué pasa en medio? ¿Hay un punto a partir del cual cambian de golpe, o crecen un poco más con cada paso?

## Diseño

300 mundos nuevos (semillas 121001 a 121300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. Con esos programas siembro **cinco mundos** iguales de 20.000 ticks, con mutación y con los parásitos del 112. Solo cambia cuántas crías dejan en cada víctima: **3, 5, 8, 12 o 20**.

Al final mido la longitud de los programas.

## Qué he visto antes de lanzar

30 mundos de ensayo (121901 a 121930), que no se usan. En 1 se extinguió la población con 20 crías. En los otros 29:

| Crías por víctima | 3 | 5 | 8 | 12 | 20 |
|---|---|---|---|---|---|
| Instrucciones por programa, mediana (16,2 al empezar) | 18,1 | 20,8 | 24,8 | 28,3 | 30,3 |
| Mundos donde crecen 3 o más desde el principio | 4 | 21 | 24 | 26 | 28 |
| Muertes por parásitos, mediana | 8.302 | 19.471 | 20.180 | 24.602 | 37.127 |

Cada paso alarga más que el anterior en 24, 26, 26 y 25 de 29 mundos. En el 120 el ensayo me engañó con las 3 crías, así que no doy nada por hecho.

## Criterio

**Validez:** hacen falta 240 mundos con las cinco poblaciones vivas al final. **Control positivo:** con 20 crías los programas acaban más largos que con 3, como en el 120, con p < 0,05.

Cuatro pruebas principales, una por paso, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0125 cada una. En cuántos mundos acaban más largos:

1. Con **5** crías que con 3.
2. Con **8** que con 5.
3. Con **12** que con 8.
4. Con **20** que con 12.

**Predigo** que la mayoría en los cuatro: crecen poco a poco.

**Potencia:** con 285 mundos decididos, 93 % en cada prueba si la proporción real es de 62 de cada 100.

| Resultado | Lectura |
|---|---|
| Los cuatro pasos | Es gradual: cuanto más aprietan, más se alargan |
| Solo algunos, seguidos | Hay un tramo donde crecen, y fuera de él no lo veo |
| Solo uno | Parece un salto en ese punto |
| Ninguno, con el control bien | Crecen entre 3 y 20, pero los pasos son demasiado pequeños para verlos |

**Secundarias, sin umbral:** en cuántos mundos crecen 3 instrucciones o más, muertes, extinciones y cuántas instrucciones podrían ejecutarse con cada número de crías.

## Límites conocidos

- Solo cambio las crías. También podría cambiar lo que tardan en morir o lo que aprenden.
- **Más crías no es solo más muertes.** Con 5 y con 8 mueren parecidos en el ensayo, y no crecen lo mismo. No sé qué parte del efecto es de cada cosa.
- 20.000 ticks. Quizá con más tiempo todas acaben en la misma longitud.
- La longitud se paga más desde la instrucción 33, y eso puede frenar los últimos pasos.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 121001 121300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/121-poco-a-poco/run.ts
node experiments/121-poco-a-poco/analyze.ts
```

## Resultados

Ejecutado la noche del 2026-12-30 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 290 mundos; pedía 240. En los otros 10 se extinguió alguna población: 9 veces con 20 crías y 2 con 12. **Control positivo:** con 20 crías acaban más largos que con 3 en 280 de 290, p = 1e-69.

Las cuatro predicciones se cumplen. Mundos en que los programas acaban más largos:

1. Con **5** crías que con 3: 216 de 290, p = 3e-17.
2. Con **8** que con 5: 242 de 290, p = 3e-32.
3. Con **12** que con 8: 229 de 290, p = 5e-24.
4. Con **20** que con 12: 227 de 290, p = 7e-23.

| Crías por víctima | 3 | 5 | 8 | 12 | 20 |
|---|---|---|---|---|---|
| Instrucciones por programa, mediana (18,2 al empezar) | 18,8 | 21,6 | 25,9 | 28,6 | 30,6 |
| Mundos donde crecen 3 o más desde el principio | 25 | 118 | 210 | 246 | 265 |
| Instrucciones que podrían ejecutarse, mediana | 17,5 | 19,0 | 21,4 | 22,0 | 22,7 |
| Muertes por parásitos, mediana | 7.376 | 17.688 | 23.144 | 29.450 | 50.509 |

## Conclusión

**Es gradual.** Cuantas más crías deja el parásito en cada víctima, más se alargan los programas, y no veo un punto donde cambien de golpe.

**Esto suaviza el límite del 120.** Alargarse no es cosa solo de los parásitos más agresivos: con 5 crías por víctima ya crecen, y con 8 crecen 3 instrucciones o más en 210 de 290 mundos.

**Lo que no prueba:**

- Que el disfraz, o la competencia con la mezcla, también sean graduales. Del 113 al 119 solo usé 20 crías.
- Qué lo causa. Al subir las crías suben también las muertes y los parásitos vivos.
- Que con más tiempo no acaben todos en la misma longitud.
