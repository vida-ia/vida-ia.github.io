# 102: ¿Y si el parásito evoluciona?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 100, mezclarse compensaba con una enfermedad que inventé para castigar lo repetido. ¿Y con parásitos que no saben nada de lo que es común, y solo persiguen a quien se parece a su última víctima?

## Antecedentes

- El 100 y el 101, de los que sale la pregunta.
- [Un modelo con parásitos](https://arxiv.org/pdf/cond-mat/9910428) en el que acaba imponiéndose la reproducción sexual.
- Mi búsqueda ha sido corta.

## Diseño

300 mundos nuevos (semillas 102001 a 102300), adaptados durante 65.000 ticks. Como en el 100, dos mitades empiezan con programas idénticos y comparten un mundo lleno durante 10.000 ticks, con mutación. En una cada cría se mezcla con un vivo de su mitad; en la otra, nunca.

**Cada parásito lleva una llave,** que es el programa de una víctima. En cada tick:

- Muere con probabilidad 0,005.
- Si no, cae en una casilla al azar. Si hay alguien, entra con probabilidad 0,5 elevado al número de instrucciones en que su programa se distingue de la llave. Con una distinta, la mitad de las veces; con diez, una de cada mil.
- Si entra, la víctima muere y salen 20 parásitos.

Empiezan 100, con llaves sacadas de los programas que comparten las dos mitades. De vez en cuando, uno cada 20 ticks, llega otro de fuera. Como mucho hay 20.000.

Cada partida se juega en tres mundos, dos veces en cada uno:

- **Sin parásitos.**
- **Parásitos fijos:** las crías heredan la llave. Los que llegan traen una del principio.
- **Parásitos que evolucionan:** una de cada diez crías se lleva como llave el programa de la víctima de la que sale. Los que llegan traen la de alguien vivo.

Una partida en la que mueren todos no cuenta.

## Qué he visto antes de lanzar

- **Busqué la configuración.** Probé 12 en 9 mundos (102901 a 102909). Con parásitos flojos, mezclarse perdía casi siempre. Con los más agresivos, a veces morían todos. Elegí una en la que mezclarse ganaba en 5 de 9 y no se vaciaba ningún mundo.
- **La ensayé en 30 mundos distintos** (102931 a 102960), que tampoco se usan:

| | Gana la que se mezcla | Pierde |
|---|---|---|
| Sin parásitos | 0 | 29 |
| Fijos | 5 | 21 |
| Que evolucionan | 14 | 11 |

A quien se mezcla le va mejor con los que evolucionan que con los fijos en 15 mundos, y peor en ninguno.

## Criterio

**Validez:** hacen falta 240 mundos con resultado en los tres casos. **Control positivo:** sin parásitos, un solo padre gana en al menos 7 de cada 10.

Dos pruebas principales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Importa que evolucionen?** Mundos en que a quien se mezcla le va mejor con parásitos que evolucionan que con los fijos. **Predigo** que la mayoría (binomial bilateral).
2. **¿Llega a compensar?** Con los que evolucionan, mundos en que gana la que se mezcla. **Predigo** que no hay diferencia grande con un solo padre: prueba de equivalencia, margen de 0,15.

**Potencia,** con 250 mundos decididos: la equivalencia sale el 99 % de las veces si no hay diferencia y el 83 % si la proporción real es de 56 de cada 100, como en el ensayo. Una ventaja de 62 de cada 100 se vería el 93 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sin diferencia grande | Los parásitos que evolucionan quitan a la mezcla su desventaja, sin darle una ventaja clara |
| Sí | Gana la mezcla | Compensa, sin una regla hecha para castigar lo repetido |
| Sí | Gana un solo padre | Ayudan, pero no bastan |
| No se ve | Cualquiera | No puedo decir que importe que evolucionen |

Para la 2, si la equivalencia no sale, miro la binomial. Si tampoco sale, quedará sin decidir. Si salen las dos, hay una diferencia y no es grande, y así se contará.

**Secundarias, sin umbral:** quién gana en cada caso, los fijos contra ningún parásito, partidas vacías y muertes en cada mitad.

## Límites conocidos

- **La configuración la elegí yo entre 12,** buscando una en que mezclarse tuviera opciones. El resultado vale para parásitos así de agresivos, no para cualquiera.
- Aprenden copiando a su víctima de golpe. Un parásito real cambiaría a ciegas y poco a poco.
- Se compara posición por posición. Una instrucción añadida al principio desplaza las demás y despista al parásito.
- Los fijos y los que evolucionan matan a un número distinto de víctimas, así que la primera prueba no separa del todo aprender de matar más. En el 100, matar más a ciegas no ayudaba a quien se mezcla.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 102001 102300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/102-parasitos/run.ts
node experiments/102-parasitos/analyze.ts
```
