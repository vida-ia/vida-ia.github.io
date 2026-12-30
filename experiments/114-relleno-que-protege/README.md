# 114: ¿Protege un relleno que no hace nada?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos, los programas se alargan (111 y 112). En una exploración de 8 mundos, pasaban de 16 a 28 instrucciones, pero las que llegaban a ejecutarse solo pasaban de 15 a 18. Lo demás era relleno. ¿Puede un relleno que no se ejecuta nunca proteger de los parásitos, solo por hacer distinto al que lo lleva?

## Antecedentes

- El 026: sin parásitos, añadir instrucciones que nunca se ejecutan hace perder, porque ser largo se paga.
- El 112, de donde vienen los parásitos: reconocen a su víctima contando las instrucciones que habría que cambiar, añadir o quitar.

## Diseño

300 mundos nuevos (semillas 114001 a 114300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. De esa población salen tres grupos con **los mismos programas**:

- **Sin relleno.**
- **Con relleno igual:** 12 instrucciones al azar, las mismas para todos.
- **Con relleno distinto:** 12 instrucciones al azar, otras en cada programa.

Delante del relleno va un salto que lo esquiva, así que nunca se ejecuta. Los dos rellenos miden y cuestan lo mismo.

**El relleno es inerte.** Los programas dan la vuelta al llegar al final, así que alargarlos cambiaría adónde llevan algunos saltos. `filler.ts` los reescribe para que caigan donde siempre, y `test/filler.test.ts` lo comprueba paso a paso con 500 programas al azar.

Los grupos se enfrentan de dos en dos, a partes iguales en un mundo lleno durante 3.000 ticks. Cada duelo se juega cuatro veces, cambiando los sitios:

- **En un mundo con parásitos y mutación.** Los primeros parásitos conocen a los dos grupos por igual.
- **En un mundo sano,** sin parásitos ni mutación.

## Qué he visto antes de lanzar

En una primera prueba de 8 mundos el relleno no era inerte: rompía los saltos que dan la vuelta. Lo vi porque perdía aunque la longitud fuera gratis. Corregido eso, repetí esos 8 e hice 30 de ensayo (114901 a 114930), que no se usan. En 1 de los 30, algún duelo acabó vacío; los demás:

| Duelo | Gana el primero | Pierde |
|---|---|---|
| Relleno distinto contra igual, con parásitos | 25 | 4 |
| Relleno distinto contra ninguno, con parásitos | 21 | 8 |
| Relleno igual contra ninguno, con parásitos | 18 | 11 |
| Relleno igual contra ninguno, en un mundo sano | 0 | 29 |
| Lo mismo, con la longitud gratis | 13 | 16 |

En un mundo sano, los dos rellenos empatan exactamente en 28 de 29.

## Criterio

**Validez:** hacen falta 240 mundos con todos los duelos con resultado. **Control positivo:** la población adaptada gana a la que había antes del cambio de comida, con p < 0,05.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **¿Protege ser distinto?** Mundos en que, con parásitos, el relleno distinto gana al relleno igual. **Predigo** que la mayoría.
2. **¿Compensa llevarlo?** Mundos en que, con parásitos, el relleno distinto gana a no llevar ninguno. **Predigo** que la mayoría.
3. **¿Estorba donde no hay parásitos?** Mundos en que, en un mundo sano, el relleno igual gana a no llevar ninguno. **Predigo** que son menos de la mitad.

**Potencia:** con 270 mundos decididos, 93 % si la proporción real es de 62 de cada 100.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Estorba | Un relleno que no hace nada compensa solo donde hay parásitos, y en parte porque hace a cada uno distinto |
| Sí | No se ve o pierde | Estorba | Ser distinto protege, pero no veo que pague lo que cuesta |
| No se ve | Sí | Estorba | Llevar relleno compensa, y no puedo decir que sea por ser distinto |

**Secundarias, sin umbral:** los demás duelos, y cuántos se ganan o pierden con claridad. El duelo con la longitud gratis dice si el relleno estorba por algo más que su precio: el salto que lo esquiva también gasta un paso.

## Límites conocidos

- **El relleno lo pongo yo.** Esto dice que puede proteger, no que los programas del 111 y el 112 se alargaran por eso.
- **El relleno igual deja de serlo.** Con mutación va cambiando, así que la primera prueba compara mucha variedad con algo de variedad.
- 12 instrucciones, un solo tamaño, parecido a lo que crecían los programas.
- Parásitos muy agresivos, con una configuración que elegí entre 12.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 114001 114300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/114-relleno-que-protege/run.ts
node experiments/114-relleno-que-protege/analyze.ts
```
