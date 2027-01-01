# 162: ¿Importa cuántos mueren, o quiénes?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos, los que nunca se mezclan desaparecen aunque los demás los protejan; sin ellos se quedan con casi todos los mundos (161). Los parásitos hacen dos cosas a la vez: matan a muchos, y eligen a quién, porque solo entran en los programas que conocen. **¿Mezclarse compensa porque hay muchas muertes, o por a quién le tocan?**

## Diseño

120 mundos nuevos (semillas 162001 a 162120). Como en el 161: unos programas se mezclan en tres de cada diez crías y otros nunca, nadie cambia de costumbre y los que nunca se mezclan empiezan siendo uno de cada diez. Cada cría mide lo mismo que su madre, la longitud no cuesta nada y las partidas duran 24.000 ticks. Tres por mundo, con los mismos 1.200 programas en los mismos sitios:

- **Con parásitos,** que dejan 20 crías siempre.
- **Muertes al azar:** en cada tick mueren tantos como mataron los parásitos en ese mismo tick de la partida anterior, pero elegidos por sorteo entre los vivos.
- **Ninguna de las dos.**

**La medida** es quién tiene la mayoría al final. Si las costumbres dieran igual, los que nunca se mezclan se quedarían con uno de cada diez mundos, su parte al empezar.

## Qué he visto antes de lanzar

**Un diseño descartado.** Primero repetí al azar las muertes de un mundo donde nadie se mezcla, que son muchas más. En 4 de los 8 mundos probados la población se extinguió: las oleadas caían cuando ya quedaban pocos. Con las muertes de la propia partida eso casi no pasa.

**Un ensayo de 20 mundos** (162901 a 162920) con el diseño de arriba, que no se usa. En dos se extinguió la población en alguna partida y no cuentan. Mundos que se quedan los que nunca se mezclan:

| | Mundos de 18 | Por suerte |
|---|---|---|
| Con parásitos | **0** | 2 |
| Mismas muertes, al azar | **10** | 2 |
| Sin muertes añadidas | **9** | 2 |

## Criterio

**Validez:** hacen falta 90 mundos con vivos al final de las tres partidas. **Control positivo:** las muertes al azar suman exactamente las mismas que las de los parásitos en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, umbral p < 0,025 cada una:

1. **¿Importa a quién matan?** De los mundos que se quedan los que nunca se mezclan solo con parásitos o solo con muertes al azar, **predigo** que la mayoría son con muertes al azar (binomial bilateral).
2. **¿Ganan los que nunca se mezclan si las muertes son al azar?** **Predigo** que se quedan con más de uno de cada diez mundos (binomial, en un solo sentido).

**Potencia:** más del 99 % para las dos si ganan en la mitad de los mundos, como en el ensayo. Si ganaran en uno de cada cuatro, más del 95 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Lo que hace rentable mezclarse es a quién matan, no cuántos mueren |
| Sí | No | A quién matan cuenta, pero las muertes solas también perjudican a quien no se mezcla |
| No | Sí | No lo explica ninguna de las dos cosas |
| No | No | Podría bastar con que mueran muchos |

**Sin predicción:** si las muertes al azar cambian algo respecto a que no haya ninguna.

## Límites conocidos

- Las muertes se concentran al principio, antes de que los que se mezclan se queden con el mundo. Lo que pruebo es esa cantidad, no otra mayor.
- «A quién» mezcla dos cosas: que el parásito persigue programas concretos, y que aprende de los que mata. Aquí no se separan.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 162001 162120 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/162-a-quien-matan/run.ts
node experiments/162-a-quien-matan/analyze.ts
```
