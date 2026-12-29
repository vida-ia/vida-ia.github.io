# 089: ¿Elegir castiga lo nuevo?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 088, las poblaciones que eligen a la pareja más parecida competían peor que las que se mezclan a ciegas. Mi sospecha: quien lleva un cambio nuevo se parece un poco menos al resto, casi nadie lo elige, y el cambio se apaga aunque no tenga nada de malo. ¿Es así?

## Antecedentes

- El 087 y el 088.
- En biología se conoce que emparejarse según la frecuencia de un rasgo puede perjudicar a los raros. No he buscado trabajos nuevos.

## La marca

Uso una marca que no hace nada. De los ocho bits que dicen qué operación es una instrucción, el programa solo lee cuatro; cambio uno de los otros. El programa actúa exactamente igual, y lo único distinto es que se parece un poco menos a los demás. Si la marca se pierde, no puede ser porque sea mala.

## Diseño

120 mundos nuevos (semillas 89001 a 89120), de 25.000 ticks con un solo padre. De cada población saco 1.200 fundadores, escribo la marca en algunos, en una instrucción al azar igual para todos, y los suelto 2.000 ticks sin mutación:

- **Rara:** en 1 de cada 20.
- **Común:** en la mitad.

De tres formas: con un solo padre, mezclándose a ciegas, y eligiendo a la más parecida de treinta. Cada caso se repite ocho veces por mundo, con otros fundadores y otra instrucción, y uso la media.

**La medida** es qué parte de los vivos lleva la marca al final.

El comienzo común sirve de control. Si elegir castiga lo raro, y no la marca en sí, siendo la mitad no debería perder ni ganar.

## Qué he visto antes de lanzar

Veinte mundos de ensayo (89901 a 89920), que no se usan:

- Rara: del 5 % inicial queda de media el 5,3 % con un solo padre, el 5,2 % a ciegas y el 0,8 % eligiendo. Eligiendo queda menos que a ciegas en los 20.
- Común: sigue cerca de la mitad en los tres casos. Eligiendo queda menos que a ciegas en 9 de 20.

## Criterio

**Validez:** un mundo cuenta si nadie se extingue en ninguna suelta. Hacen falta 100.

Dos pruebas principales, sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Se apaga la marca rara?** Eligiendo contra a ciegas, binomial bilateral. **Predigo** que queda menos eligiendo, y que la mediana es la mitad o menos que a ciegas.
2. **¿Y si es común?** Eligiendo contra a ciegas. **Predigo** que no hay diferencia grande: prueba de equivalencia, margen de 0,20.

**Potencia:** para ver una ventaja de 70 de cada 100 mundos, 99 % con 120 y 97 % con 100. Para la equivalencia, si no hay ninguna diferencia, 99 % y 96 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sin diferencia grande | Elegir castiga lo raro por ser raro, aunque no haga nada |
| Sí | Otra cosa | Se apaga, pero no solo por ser rara |
| No | Cualquiera | La sospecha no se sostiene |

**Secundarias, sin umbral:** cada una contra un solo padre, cómo cambia a los 500 y 1.000 ticks, y en cuántas sueltas desaparece del todo.

## Límites conocidos

- Prueba que lo raro se apaga, no que eso explique todo lo que pierde el 088.
- La marca empieza en 1 de cada 20. Una mutación empieza en uno solo, que aún lo tendría más difícil.
- Un cambio bueno tiene a favor lo que mejora. No mido cuánto tendría que mejorar para compensar.

## Ejecución

```sh
seq 89001 89120 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/089-castiga-lo-nuevo/run.ts
node experiments/089-castiga-lo-nuevo/analyze.ts
```
