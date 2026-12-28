# 072: ¿Corre más si hay a quién evitar?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 071, la costumbre de elegir a la pareja más parecida se extendía sola. Parecía ir más deprisa cuando había otra familia en el mundo, pero lo vi después, sin haberlo previsto. Además, esa versión también tenía otra comida. ¿Se repite en mundos nuevos? ¿Es por la familia o por la comida?

## Antecedentes

Los del 071. Es conocido que un rasgo así puede extenderse si las crías cruzadas salen peor. No busco descubrirlo, sino saber si es lo que pasa aquí.

## Diseño

400 mundos nuevos (semillas 72001 a 72400), con el pasado del 071: 25.000 ticks en común y 40.000 separadas, una hermana con migajas y otra con banquetes. Después, 2.500 ticks juntas, con la misma barrera y mezclándose siempre con alguien vivo de cualquier parte.

Uno de cada 20 fundadores mira diez candidatos y se queda con el más parecido. Los demás toman uno al azar. Las crías heredan esa costumbre de la madre o de la pareja, a cara o cruz.

Cuatro versiones, que cambian una cosa cada vez:

- **Dos familias y dos comidas:** cada hermana en la mitad con su comida.
- **Una familia y dos comidas:** en las dos mitades vive la hermana de las migajas.
- **Una familia y una comida:** la misma hermana, con migajas en todas partes.
- **Marca neutra:** dos familias y dos comidas, pero el rasgo raro no hace nada.

**La medida:** qué parte de la población tiene la costumbre a los 2.500 ticks.

## Qué he visto antes de lanzar

- En los datos del 071, a los 2.500 ticks la costumbre estaba más extendida con dos familias y dos comidas que con una y una en 149 de 220 mundos.
- En doce semillas de fuera (72981 a 72992), que no se usan: dos familias contra una, con dos comidas, 6 de 11. Dos comidas contra una, con una familia, 7 de 12. Elegir contra la marca, con una familia y una comida, 7 de 11.

## Criterio

**Validez:** hacen falta 350 mundos con alguien vivo al final en las cuatro versiones. **Control positivo:** con una familia y una comida, elegir crece más que la marca en al menos 6 de cada 10 mundos sin empate.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **¿Crece más con dos familias que con una, si hay dos comidas?** **Predigo** que sí.
2. **¿Crece más con dos comidas que con una, si hay una familia?** **Predigo** que no hay diferencia: los de una misma familia se parecen, coman lo que coman.

**Efecto mínimo que me importa:** 60 de cada 100 mundos. Con 350 mundos sin empate la potencia es del 93 %, y con 300 del 89 %.

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,10, el mismo efecto mínimo) da p < 0,025. Si de verdad no hay diferencia, lo detecta el 92 % de las veces con 350 mundos sin empate y el 85 % con 300.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sin diferencia | La acelera la otra familia, no la comida |
| Sí | Sí | La aceleran las dos cosas |
| Sin diferencia | Sí | Lo que parecía la familia era la comida |
| Sin diferencia | Sin diferencia | La pista del 071 no se sostiene |
| Otra cosa | | Se cuenta tal cual |

**Secundarias, sin umbral:** la comparación original del 071 (dos y dos contra una y una), y las demás versiones contra la marca.

## Límites conocidos

- La otra familia llega adaptada a su mitad y la única familia no. Que haya dos familias trae las dos cosas: a quién evitar y alguien mejor preparado al otro lado.
- Falta la versión con dos familias y una sola comida. Una de las dos estaría fuera de sitio y duraría poco.
- La costumbre no es parte del programa y no muta. Buscar pareja es gratis.

## Ejecución

```sh
seq 72001 72400 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/072-a-quien-evitar/run.ts
node experiments/072-a-quien-evitar/analyze.ts
```

## Resultados

396 mundos válidos de 400. El control positivo pasa: con una familia y una comida, elegir crece más que la marca en 282 de 336 mundos sin empate (p = 2 × 10⁻³⁸).

| Prueba principal | Mundos | p | Equivalencia | Resultado |
|---|---|---|---|---|
| 1. Dos familias contra una, con dos comidas | 233 de 356 | 6 × 10⁻⁹ | | Sí |
| 2. Dos comidas contra una, con una familia | 186 de 359 | 0,53 | p = 0,001 | Sin diferencia |

A los 2.500 ticks, sobre los 396 mundos:

| Versión | Parte con la costumbre (mediana) | Media | Ya es mayoría | Se ha perdido |
|---|---|---|---|---|
| Dos familias y dos comidas | 74 % | 56 % | 231 | 89 |
| Una familia y dos comidas | 27 % | 40 % | 157 | 123 |
| Una familia y una comida | 30 % | 39 % | 154 | 89 |
| Marca neutra | 0 % | 4 % | 0 | 235 |

**Secundarias, sin umbral:** la comparación original del 071 se repite, 228 de 354. Contra la marca, elegir crece más con dos familias en 298 de 337 mundos, y con una familia y dos comidas en 256 de 321.

## Conclusión

Se cumplen las dos predicciones. La costumbre de elegir a la pareja más parecida se extiende más deprisa cuando hay otra familia en el mundo, y la comida por sí sola no cambia nada que me importe. La pista del 071 era buena, y no se debía a la comida.

Sin otra familia también se extiende, más despacio. Tener a quién evitar la acelera, pero no hace falta.

Lo que no puedo separar es qué tiene la otra familia. Con ella llegan a la vez los cruces que salen mal y un rival adaptado a la otra mitad. Tampoco probé dos familias con una sola comida, así que no sé si el efecto de la familia depende de que cada una tenga la suya.
