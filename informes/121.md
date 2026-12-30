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
