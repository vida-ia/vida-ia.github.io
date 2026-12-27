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

## Resultados

Ejecutado la noche del 2026-12-27, sin paradas. Datos en `results.json`.

**Validez y controles:** se cumplen. Hay 238 mundos válidos. La marca neutra acaba siendo mayoría en 14 (6 %) y no mezclarse, en 236.

1. **Mirar diez se extiende más que una marca:** de los 169 mundos donde solo se extiende uno de los dos, 167 son a favor de elegir, p = 4e-47. Predicción cumplida.
2. **Que se extienda más con dos hermanas que con una familia queda sin decidir:** 58 de 97, p = 0,067. La equivalencia tampoco se cumple (p = 0,17). Predicción no confirmada.
3. **Mirar dos se extiende más que una marca:** en 72 de 79, p = 1e-14. Predicción cumplida.

| De 238 mundos | Acaba siendo mayoría | Desaparece | Parte de la población a los 1.000 ticks (mediana) | A los 2.500 |
|---|---|---|---|---|
| Diez, dos hermanas | 179 | 59 | 16 % | 70 % |
| Diez, una familia | 160 | 78 | 9 % | 26 % |
| Dos, dos hermanas | 79 | 158 | 5 % | 2 % |
| Marca neutra | 14 | 214 | 2 % | 0 % |
| Sin mezcla | 236 | 2 | 100 % | 100 % |

Todas empiezan en el 5 %.

**Secundarias, sin umbral:** mirar diez también se extiende con una sola familia (152 de 158 frente a la marca), más que mirar dos (120 de 140) y menos que no mezclarse (1 de 59).

**Exploración posterior, no prevista:**

- **Más deprisa con dos hermanas:** a los 1.000 ticks el rasgo está más extendido con dos hermanas que con una familia en 149 de 235 mundos, y a los 2.500 en 149 de 220.
- **Llega tarde para las especialistas:** las dos familias quedan en 28 mundos si el rasgo raro mira diez, en 15 con la marca y en 96 si no se mezcla. En el 070, con todas eligiendo desde el principio, quedaban en 46 de 144.

## Conclusión

**La costumbre de elegir a quien se te parece se extiende sola, aunque empiece siendo rara.** Basta con mirar a dos, que en el 070 no protegía a las especialistas.

**No hace falta que haya otra familia a la que evitar.** Con una sola también se extiende, seguramente porque mezclarse con alguien parecido estropea menos a las crías. Eso no lo he medido aquí.

Que la otra familia lo acelere es una pista de la exploración, no un resultado. Tampoco sabría decir si sería por la familia o por la comida, porque las dos cambian a la vez.

**Siguiente paso posible:** repetir esa comparación en mundos nuevos, midiendo la velocidad y separando la familia de la comida.
