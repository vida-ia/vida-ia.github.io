# 067: ¿Bastan unos pocos viajeros para que dos hermanas se sigan entendiendo?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 066, dos poblaciones separadas dejaban de entenderse poco a poco. ¿Cuánto contacto hace falta para evitarlo?

## Antecedentes

Solo he leído resúmenes. En modelos de genética de poblaciones, un poco de contacto ya dificulta que se formen barreras: [Bank, Bürger y Hermisson (2012)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3389979) concluyen que las incompatibilidades neutras no se mantienen si hay intercambio. En [organismos digitales](https://www.journals.uchicago.edu/doi/10.1086/674359), Anderson y Harmon (2014) ven que la especiación sin diferencias de ambiente, como la de aquí, es la más sensible al contacto.

## Diseño

150 mundos nuevos (semillas 67001 a 67150), reglas de `baseline`, accidentes de siempre y un solo padre. Tras 25.000 ticks de pasado común, dos hermanas de 1.200 programas viven 40.000 ticks en mundos distintos. Tres versiones que empiezan igual:

- **Solas:** cada 1.000 ticks aparece en cada mundo una copia de alguien del mismo mundo. Es el control: la misma molestia, sin contacto.
- **Un viajero cada 10.000 ticks:** una copia de alguien de la otra hermana, en cada dirección. Tres viajes en total.
- **Un viajero cada 1.000 ticks:** lo mismo, 39 viajes. En cada población viven unos 950.

El viajero se elige al azar, cae en una casilla libre y lleva la energía de un fundador. El original se queda en su mundo.

**La medida:** al final, 1.000 crías mezcladas en el laboratorio, con un progenitor fértil de cada hermana, y cuántas pueden criar.

## Qué he visto antes de lanzar

En doce semillas de fuera (67981 a 67992) he mirado también las comparaciones principales:

- Con un viajero cada 1.000 ticks, las crías son más fértiles que sin contacto en los 12 mundos, y más que con uno cada 10.000 en 9.
- Con uno cada 10.000, más que sin contacto en 6 de 12.
- En cuatro mundos miré además quién desciende de un viajero. Casi siempre es todo o nada: los descendientes de un viajero ocupan por completo uno de los dos mundos.

## Criterio

**Validez:** hacen falta 120 mundos con crías en las tres versiones. **Control positivo:** sin contacto dejan de entenderse. Las crías entre hermanas son menos fértiles que las de una misma en al menos 7 de cada 10 mundos.

**Efecto mínimo que me importa:** 65 de cada 100 mundos; la potencia es del 91 % con 150 mundos y del 85 % con 120.

Dos pruebas principales sobre la fertilidad de las crías entre hermanas, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **¿Se entienden mejor con un viajero cada 1.000 ticks que solas?** **Predigo** que sí.
2. **¿Se entienden mejor con uno cada 1.000 que con uno cada 10.000?** **Predigo** que sí.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | El contacto las mantiene unidas, y la cantidad importa |
| Sí | Sin diferencia | Basta con muy pocos viajeros |
| Sin diferencia | Cualquiera | Ese hilo de contacto no basta |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,15) da p < 0,025.

**Secundarias, sin umbral:** un viajero cada 10.000 ticks contra ninguno, si con contacto las crías entre hermanas todavía son menos fértiles que las de una misma, y cuántas poblaciones acaban siendo descendientes de viajeros.

## Límites conocidos

- Aquí las hermanas no se mezclan entre ellas: el viajero se reproduce solo. Si se mantienen compatibles puede ser porque la familia de una reemplaza a la otra, no porque intercambien trozos. La última secundaria sirve para verlo.
- Una copia del mismo mundo también puede extenderse, y contaría como descendiente de viajero en la versión sin contacto.
- Los dos mundos tienen las mismas reglas. Con ambientes distintos, los viajeros llegarían peor preparados.

## Ejecución

```sh
seq 67001 67150 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/067-un-hilo-de-contacto/run.ts
node experiments/067-un-hilo-de-contacto/analyze.ts
```

## Resultados

Ejecutado el 2026-12-27, con una parada por falta de memoria a los 92 mundos. Los ya guardados no se repitieron. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Los 150 mundos son válidos, y sin contacto las hermanas dejan de entenderse en 130 de 148.

1. **Con un viajero cada 1.000 ticks se entienden mejor que solas:** en 103 de 150 mundos, p = 6e-6. Predicción cumplida.
2. **Y mejor que con uno cada 10.000:** en 95 de 149, p = 0,001. Predicción cumplida.

| | Solas | Uno cada 10.000 | Uno cada 1.000 |
|---|---|---|---|
| Crías fértiles entre hermanas (mediana) | 69 % | 75 % | 84 % |
| Crías fértiles dentro de una hermana (mediana) | 94 % | 95 % | 95 % |
| Mundos con menos de la mitad de crías fértiles | 27 | 16 | 10 |
| Poblaciones formadas sobre todo por descendientes de viajeros | 31 de 300 | 46 de 300 | 117 de 300 |

En la columna "Solas" los viajeros son copias del mismo mundo: ese 31 de 300 es lo que se extiende una copia sin venir de fuera.

**Secundarias:** un viajero cada 10.000 ticks gana a ninguno en 84 de 149 mundos, p = 0,14, y la equivalencia da p = 0,018. Con uno cada 1.000 el entendimiento no se conserva entero: las crías entre hermanas siguen siendo menos fértiles que las de una misma en 118 de 145.

## Conclusión

**Un hilo de contacto frena la separación, pero no la impide.** Un solo viajero cada 1.000 ticks, en poblaciones de unos 940, basta para notarlo. Con tres viajes en total no se ve efecto.

**Lo que ocurre se parece más a un reemplazo que a un entendimiento.** Con contacto frecuente, en 105 de 150 mundos al menos una de las dos poblaciones acaba formada sobre todo por descendientes de viajeros. Una hermana sustituye a la otra, y se entienden porque vuelven a ser familia.

Mirado después, sin prerregistro: donde una población fue reemplazada, la mediana de crías fértiles es del 90 %. Donde no lo fue ninguna, del 76 %.

**Lo que no prueba:** que el reemplazo sea la única causa. Las poblaciones reemplazadas no se eligieron al azar, y no he probado a impedirlo.

**Siguiente paso posible:** el mismo hilo de contacto, pero con una comida distinta en cada mundo. Ahí el viajero llega mal preparado y quizá no pueda reemplazar a nadie.
