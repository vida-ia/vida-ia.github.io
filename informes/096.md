# 096: ¿Se estropearon o cambiaron de oficio?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 095, en 37 de 200 mundos una población ya adaptada que empezó a mezclarse acabó claramente peor de lo que era. Con un solo padre no pasó en ninguno. ¿La mezcla las estropeó, o se adaptaron a mezclarse, aunque así compitan peor solas?

## Antecedentes

- El 095, del que sale la pregunta. Sus duelos eran sin mezcla, así que no distinguían una cosa de la otra.
- El 059: las poblaciones que se mezclan aprenden a aguantar la mezcla con un extraño.
- No he buscado trabajos nuevos.

## Diseño

300 mundos nuevos (semillas 96001 a 96300), con la vida del 095: 25.000 ticks con un solo padre y migajas, 40.000 con banquetes, y ahí está **el punto de partida**. Después, 40.000 ticks mezclándose cada cría con un vivo al azar.

La población final se enfrenta a su punto de partida en dos duelos, con los mismos programas y las mismas semillas:

- **A solas:** cada cría tiene un solo padre, como en el 095.
- **Con mezcla:** cada cría se mezcla con un vivo al azar **de su propio bando**. Los bandos nunca comparten genes.

Lo demás es igual que en el 095: 600 de cada uno, sin mutación, 3.000 ticks, cuatro partidas, la mitad con los lados cambiados.

**Empeora claramente:** deja como mucho uno de cada cuatro descendientes en el duelo a solas.

**Nuevo en el simulador:** `mixAnywhere: 'side'`, apagado por defecto y con test.

## Qué he visto antes de lanzar

Cuarenta mundos de ensayo (96901 a 96940), que no se usan:

- Quitando los 14 mundos donde no hay margen para ver diferencias, la población que se mezcló va mejor en el duelo con mezcla que a solas en 19 de 26.
- Empeoran claramente 11 de 40. Con la mezcla encendida, 2 de esos 11 ganan a lo que eran, y los otros 9 siguen perdiendo.

## Criterio

**Validez:** hacen falta 255 mundos con todos los duelos terminados. **Control positivo:** en los dos tipos de duelo, el punto de partida gana a la población de antes del cambio de comida en al menos 7 de cada 10.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, umbral p < 0,025 cada una:

1. **¿Se adaptaron a mezclarse?** Mundos en que la población final deja más descendientes en el duelo con mezcla que en el de a solas. No cuentan aquellos donde el mismo bando se lleva el 95 % o más en los dos. **Predigo** que sí, en la mayoría.
2. **¿Basta para explicar los que empeoran?** Entre los que empeoran claramente a solas, cuántos ganan a su punto de partida con mezcla. **Predigo** que menos de la mitad.

**Potencia:** la primera, con 200 mundos, 86 % si la proporción real es de 62 de cada 100. La segunda depende de cuántos empeoren: con 55 mundos, 93 % si gana uno de cada cuatro; con 40, 82 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Menos de la mitad | Las dos cosas: se adaptan a mezclarse, pero casi todos los que empeoran están estropeados de verdad |
| Sí | Más de la mitad | Cambiaron de oficio |
| No se ve | Menos de la mitad | La mezcla los estropeó |
| Otra cosa | | Se cuenta tal cual |

Si una prueba no llega al umbral, queda sin decidir: no se concluye que no haya diferencia.

**Secundarias, sin umbral:** victorias en los dos duelos en todos los mundos, empeoramientos claros en cada uno, descendientes medianos de los que empeoran, estériles, y la primera comparación en una población que nunca se mezcló.

## Límites conocidos

- Los que empeoran se eligen por salir mal en un duelo, y al repetir cualquier medida lo muy malo tiende a salir algo mejor. Eso empuja la segunda prueba en contra de lo que predigo. La primera usa todos los mundos y no tiene ese problema.
- En el duelo con mezcla, el punto de partida se mezcla por primera vez. Ir mejor ahí puede ser aguantar la mezcla o, simplemente, ser una población más uniforme. No lo distingue.

## Ejecución

```sh
seq 96001 96300 | xargs -P 3 -L 1 node --max-old-space-size=256 experiments/096-otro-oficio/run.ts
node experiments/096-otro-oficio/analyze.ts
```
