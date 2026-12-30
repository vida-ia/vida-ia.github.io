# 100: ¿Y si una enfermedad persigue lo común?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En 47 experimentos no he encontrado una situación en que mezclarse salga a cuenta. ¿Lo hace si hay una enfermedad que mata más a quien lleva un programa muy repetido?

## Antecedentes

- **La Reina Roja** es una explicación clásica del sexo: los parásitos se adaptan a la víctima más frecuente, y tener crías distintas protege.
- Se ha probado en simulación. En [un modelo de cadenas de bits con parásitos](https://arxiv.org/pdf/cond-mat/9910428) acaba imponiéndose la reproducción sexual. No es una idea mía; la novedad, si la hay, es verla en mi mundo.
- El 099: mezclándose siempre, 94 de cada cien vivos llevan un programa distinto; con un solo padre, 22.
- Mi búsqueda ha sido corta.

## Diseño

300 mundos nuevos (semillas 100001 a 100300). Cada población vive 65.000 ticks con un solo padre, como en el 095, hasta adaptarse a los banquetes.

De ella salen 600 programas, y cada uno se pone dos veces en un mundo lleno: una en cada mitad. Las dos mitades empiezan con programas idénticos y comparten el mismo mundo durante 10.000 ticks, con mutación:

- **La que se mezcla:** cada cría se mezcla con un vivo al azar de su propia mitad.
- **La de un solo padre:** no se mezcla nunca.

Las mitades no comparten genes. Esa partida se juega en tres mundos:

- **Sano.**
- **Enfermedad que apunta:** en cada tick, un organismo puede morir con probabilidad 0,3 por la parte de los vivos que lleva exactamente su mismo programa. Si lo lleva el 10 %, es un 3 %.
- **Enfermedad a ciegas:** en cada tick mata al mismo ritmo que la anterior mató en ese tick, pero a cualquiera.

Cada partida se juega dos veces. El resultado de un mundo es la parte de los vivos que desciende de la mitad que se mezcla, de media. Una partida en la que mueren todos no cuenta.

**Nuevo en el simulador:** `mixOnly: 'even'`, apagado por defecto y con test.

## Qué he visto antes de lanzar

Tres ensayos, con 84 mundos que no se usan:

- **24 mundos, para elegir la dosis.** Mezclarse gana en 0 sin enfermedad, en 3 con 0,1, en 12 con 0,3 y en 5 con 1. Con 1, casi todos los mundos quedan vacíos en alguna partida. Elijo 0,3.
- **40 mundos.** Gana en 22 y pierde en 14 con la que apunta. Con una a ciegas gana en 0, pero mataba casi cuatro veces más: control mal hecho, y lo cambié por el de arriba.
- **20 mundos, con el diseño final.** Gana en 11 de 18 con la que apunta y en 1 de 19 a ciegas. Con la que apunta le va mejor que a ciegas en los 13 mundos donde hay diferencia.

## Criterio

**Validez:** hacen falta 240 mundos con resultado en los tres casos. **Control positivo:** sin enfermedad, un solo padre gana en al menos 7 de cada 10, como en los experimentos anteriores.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Sale a cuenta mezclarse?** Con la enfermedad que apunta, mundos en que la mitad que se mezcla acaba siendo la mayor. **Predigo** que son más de la mitad.
2. **¿Es por apuntar a lo común?** Mundos en que le va mejor con la enfermedad que apunta que a ciegas. **Predigo** que la mayoría.

**Potencia:** la primera, con 270 mundos decididos, 96 % si la proporción real es de 62 de cada 100, que es más o menos lo que veo en los ensayos, y 85 % si es de 60.

| 1 | 2 | Lectura |
|---|---|---|
| Gana la mezcla | Sí | Primera situación en que mezclarse compensa aquí, y es porque la enfermedad persigue lo común |
| No se ve | Sí | La enfermedad ayuda a quien se mezcla, sin que pueda decir que le compense |
| Gana un solo padre | Sí | Ayuda, pero no basta |
| Cualquiera | No se ve | No puedo atribuirlo a que persiga lo común |

**Secundarias, sin umbral:** quién gana en cada caso, partidas vacías, partidas en que solo queda una mitad y muertes por enfermedad en cada una.

## Límites conocidos

- **La enfermedad está inventada para castigar lo repetido.** No es un parásito que evolucione. Demostraría que la ventaja es posible aquí, no que aparezca sola.
- La dosis se eligió porque en el ensayo funcionaba. Con menos, mezclarse perdía.
- Basta un byte distinto para que un programa cuente como otro, aunque haga lo mismo.
- Las partidas acaban casi siempre con una sola mitad viva. El resultado dice quién gana, no por cuánto.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 100001 100300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/100-una-enfermedad/run.ts
node experiments/100-una-enfermedad/analyze.ts
```
