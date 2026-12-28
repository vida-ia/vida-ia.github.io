# 074: ¿Y si no hay estériles que esquivar?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 073, la costumbre de elegir a la pareja más parecida se extendía más donde ayudaba más, y casi toda la ayuda parecía venir de esquivar a las estériles. Pero era una relación entre mundos, no una prueba. Si solo pueden ser pareja quienes ya han criado, no hay estériles que esquivar. ¿Se extiende menos la costumbre? ¿Se extiende algo?

## Antecedentes

Los del 071 y el 073. La opción de tomar pareja solo entre quienes han criado es del 055.

## Diseño

300 mundos nuevos (semillas 74001 a 74300). Cada uno tiene una sola familia, con 65.000 ticks de pasado sin mezclarse, migajas como comida y accidentes. Después se mezclan siempre, durante 2.500 ticks, con uno de cada 20 fundadores con el rasgo raro. Las crías lo heredan de la madre o de la pareja, a cara o cruz.

Cuatro versiones, con los mismos fundadores:

| | El rasgo raro mira diez y elige a la más parecida | El rasgo raro no hace nada |
|---|---|---|
| **La pareja puede ser cualquiera que esté vivo** | Cualquiera | Marca con cualquiera |
| **La pareja sale de los últimos 1.000 partos** | Quienes crían | Marca con quienes crían |

Cada versión se repite cuatro veces con otro azar.

**La medida:** la parte de la población con el rasgo raro a los 2.500 ticks, media de las cuatro repeticiones.

El núcleo no dejaba elegir a la más parecida entre quienes crían. Lo he añadido, con su test. Un mundo del 072 sale idéntico antes y después del cambio.

## Qué he visto antes de lanzar

Doce semillas de fuera (74981 a 74992), que no se usan:

- La costumbre se extiende más con cualquiera que con quienes crían en 9 de 12 mundos.
- Con quienes crían, se extiende más que la marca en 10 de 12.
- Con cualquiera, entre un 4 % y un 15 % de las parejas de la marca son estériles. Con quienes crían, casi ninguna.

## Criterio

**Validez:** un mundo cuenta con alguien vivo al final de todas las repeticiones y al menos 100 parejas revisadas en cada versión. Hacen falta 250 mundos.

**Controles:** con cualquiera, la costumbre se extiende más que la marca en al menos 6 de cada 10 mundos sin empate. Y con quienes crían hay menos parejas estériles que con cualquiera en al menos 9 de cada 10.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **¿Se extiende más la costumbre con cualquiera que con quienes crían?** **Predigo** que sí.
2. **Con quienes crían, ¿se extiende más que la marca?** **Predigo** que sí, porque entre fértiles parecerse también ayudaba un poco.

**Efecto mínimo que me importa:** 60 de cada 100 mundos. La potencia es del 89 % con 300 mundos y del 80 % con 250.

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,10) da p < 0,025. Si de verdad no hay diferencia, lo detecta el 85 % de las veces con 300 mundos y el 77 % con 250.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Esquivar a las estériles es parte de la causa, pero no toda |
| Sí | Sin diferencia | Sin estériles que esquivar, elegir no sirve de nada que importe |
| Sin diferencia | Sí | La costumbre se extiende por otra cosa. La pista del 073 no era la causa |
| Otra cosa | | Se cuenta tal cual |

**Secundarias, sin umbral:** cuánto gana la costumbre a su propia marca en cada caso, las dos marcas entre sí, cuántas veces acaba siendo mayoría o desaparece, y los nacimientos.

## Límites conocidos

- Tomar pareja entre los últimos partos cambia más cosas. Quien cría mucho presta más veces, y alguien que ya murió también puede prestar.
- Haber criado una vez no asegura poder seguir haciéndolo, y la prueba de fertilidad tampoco es perfecta.
- "Con cualquiera" y "con quienes crían" no llevan el mismo ritmo de nacimientos, así que 2.500 ticks no son las mismas generaciones.
- Una sola familia y una sola comida.

## Ejecución

```sh
seq 74001 74300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/074-sin-esteriles/run.ts
node experiments/074-sin-esteriles/analyze.ts
```
