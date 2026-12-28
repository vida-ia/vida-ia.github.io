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

## Resultados

Ejecutado la madrugada del 2026-12-28, sin paradas. Datos en `results.json`.

**Validez y controles:** se cumplen. Los 300 mundos son válidos. Con cualquiera, la costumbre gana a la marca en 283 de 300. Con quienes crían hay menos parejas estériles en 299 de 300.

1. **La costumbre se extiende más con cualquiera que con quienes crían:** en 208 de 300 mundos, p = 2e-11. Predicción cumplida.
2. **Con quienes crían se extiende más que la marca:** en 274 de 300, p = 2e-53. Predicción cumplida.

| De 300 mundos, cuatro repeticiones cada uno | Parte con el rasgo a los 2.500 ticks (mediana) | Media | Repeticiones donde es mayoría | Donde desaparece | Parejas estériles (mediana) |
|---|---|---|---|---|---|
| Elegir, con cualquiera | 28 % | 33 % | 374 de 1.200 | 259 | 6 % |
| Marca, con cualquiera | 4 % | 5 % | 1 | 549 | 8,5 % |
| Elegir, con quienes crían | 18 % | 24 % | 207 | 255 | 0 % |
| Marca, con quienes crían | 4 % | 5 % | 0 | 510 | 0 % |

Todas empiezan en el 5 %.

**Secundarias, sin umbral:**

- **Lo que la costumbre gana a su propia marca** es mayor con cualquiera en 205 de 300 mundos. De media son 28 puntos con cualquiera y 19 con quienes crían.
- **Las dos marcas** acaban casi igual (169 de 300 a favor de cualquiera).
- **Los nacimientos** son casi los mismos: un 2 % más con quienes crían.

## Conclusión

**Esquivar a las estériles es parte de la causa, pero no la mayor.** Al quitarlas, la costumbre de elegir pierde más o menos un tercio de su ventaja. Los otros dos tercios siguen ahí.

Esto matiza el 073. Allí, casi toda la ayuda en una sola cría parecía venir de esquivar a las estériles. Pero la prueba solo miraba si la cría puede criar, sí o no. Lo que falta puede estar en crías que crían, pero peor que su madre. No lo he medido.

**Lo que no prueba:** que ese tercio sea exacto. Tomar pareja entre los últimos partos también da más peso a quien cría mucho y deja prestar a quien ya murió.

**Siguiente paso posible:** hasta aquí elegir ha sido gratis. Ver si la costumbre aguanta cuando mirar candidatos cuesta energía.
