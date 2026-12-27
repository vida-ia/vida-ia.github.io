# 071: ¿Se extiende la costumbre de elegir?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 070, elegir a la pareja más parecida protegía a las dos especialistas. Pero la preferencia la tenían todas. ¿Y si se hereda y empieza siendo rara? ¿Se extiende por sí sola? ¿Se extiende más cuando hay a quién evitar?

## Antecedentes

Preferir a los parecidos es lo que [Felsenstein (1981)](https://eprints.whiterose.ac.uk/174599/1/evo.14235.pdf) llamó una regla "de un solo alelo": la misma regla sirve a los dos grupos, así que el intercambio de genes no la deshace. Solo he leído fragmentos de un repaso de Butlin y otros (2021). También es conocido que un rasgo así puede extenderse si las crías cruzadas salen peor.

## Diseño

240 mundos nuevos (semillas 71001 a 71240), con el pasado del 070: 25.000 ticks en común y 40.000 separadas con comidas distintas. Después, 25.000 ticks juntas, cada una en su mitad y con la misma barrera. Todas las crías se mezclan con alguien vivo de cualquier parte.

**El rasgo** es cuántos candidatos al azar mira una madre antes de quedarse con el más parecido. Lo normal es mirar uno. Uno de cada 20 fundadores, repartidos por igual entre las mitades, tiene un rasgo distinto. Cada cría lo hereda de la madre o de la pareja, a cara o cruz. No cambia ni cuesta nada.

Cinco versiones:

- **Diez, dos hermanas:** el rasgo raro mira diez. Cruzarse con la otra mitad sale caro.
- **Diez, una familia:** lo mismo, pero en las dos mitades vive la hermana de las migajas y solo hay migajas. No hay otra familia a la que evitar.
- **Dos, dos hermanas:** el rasgo raro mira dos.
- **Neutro, dos hermanas:** el rasgo raro solo es una marca. Mira uno, como los demás.
- **Sin mezcla, dos hermanas:** el rasgo raro no encuentra pareja y tiene crías con un solo padre. Es el control positivo, porque el 061 ya mostró que gana.

**La medida:** en cuántos mundos el rasgo raro acaba siendo mayoría.

## Qué he visto antes de lanzar

Doce semillas de fuera (71981 a 71992), dos veces:

- **Empezando a medias,** mirar diez ganó en 12 de 12 mundos con dos hermanas, y también en 12 de 12 con una familia. Era demasiado fácil para comparar nada, y por eso ahora empieza siendo raro.
- **Empezando en 1 de cada 20,** el rasgo raro acabó siendo mayoría en 10 de 12 (diez, dos hermanas), 7 (diez, una familia), 6 (dos), 1 (neutro) y 12 (sin mezcla).

Estas semillas no se usan.

## Criterio

**Validez:** hacen falta 200 mundos con alguien vivo al final en las cinco versiones. **Control neutro:** la marca es mayoría en menos de 1 de cada 10 mundos; lo esperable por azar es cerca de 1 de cada 20. **Control positivo:** no mezclarse es mayoría en al menos 9 de cada 10.

Tres pruebas principales, binomiales sobre los mundos donde el rasgo es mayoría en una versión y no en la otra, bilaterales, umbral p < 0,0167 cada una:

1. **¿Se extiende mirar diez más que una simple marca?** Con dos hermanas. **Predigo** que sí.
2. **¿Se extiende más con dos hermanas que con una sola familia?** **Predigo** que sí.
3. **¿Se extiende mirar dos más que una marca?** **Predigo** que sí, aunque en el 070 mirar dos no protegía a las especialistas.

**Efecto mínimo que me importa:** que se extienda solo en la primera versión en el 25 % de los mundos y solo en la segunda en el 10 %. La potencia es del 88 % con 200 mundos y del 94 % con 240.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Elegir se extiende solo, y más cuando hay a quién evitar |
| Sí | Sin decidir | Elegir se extiende, y no puedo decir que sea por la otra familia |
| Sin decidir | Cualquiera | No puedo afirmar que se extienda |
| Otra cosa | | Se cuenta tal cual |

La tercera se lee aparte: dice si basta un primer paso pequeño. Con estas pruebas no se puede concluir "sin diferencia".

**Secundarias, sin umbral:** la versión de una familia contra la marca, mirar diez contra mirar dos, no mezclarse contra mirar diez, y cuánto ha crecido el rasgo a los 1.000 y a los 2.500 ticks.

## Límites conocidos

- El rasgo no es parte del programa: lo llevo aparte y no muta. Mide si se extiende, no si aparece.
- La versión de una familia cambia dos cosas a la vez, la familia y la comida.
- Elegir a alguien parecido también hace que mezclarse cambie menos cosas. Puede extenderse solo por eso, sin que importen las especialistas. La segunda prueba mira si hay algo más.
- El control positivo juega con ventaja: quien no se mezcla pasa siempre su rasgo, y además se lo puede dar a otros.
- Buscar pareja es gratis.

## Ejecución

```sh
seq 71001 71240 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/071-se-hereda-elegir/run.ts
node experiments/071-se-hereda-elegir/analyze.ts
```
