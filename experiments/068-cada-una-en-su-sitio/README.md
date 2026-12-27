# 068: ¿Y si cada hermana vive con una comida distinta?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 067, un viajero cada 1.000 ticks frenaba la separación de dos hermanas, porque sus descendientes acababan ocupando el mundo de la otra. Los dos mundos tenían la misma comida. Si cada hermana vive con una comida distinta, el viajero llega mal preparado. ¿Se separan entonces a pesar del contacto?

## Antecedentes

Es la idea clásica de la especiación ecológica. En [organismos digitales](https://www.journals.uchicago.edu/doi/10.1086/674359), Anderson y Harmon (2014) cuentan que los ambientes distintos dan en general barreras más fuertes, y que sin esa diferencia la separación es más sensible al contacto. Solo he leído el resumen. Esto es, sobre todo, ver si aquí pasa lo mismo.

## Diseño

150 mundos nuevos (semillas 68001 a 68150), reglas de `baseline` con `cellCap` 1.000, accidentes de siempre y un solo padre. Tras 25.000 ticks de pasado común con migajas (400 paquetes de 10 por tick), dos hermanas de 1.200 programas viven 40.000 ticks en mundos distintos. Los banquetes son 40 paquetes de 100: la misma energía, más concentrada. Tres versiones:

- **Misma comida, con contacto:** migajas para las dos en las semillas pares, banquetes para las dos en las impares.
- **Comida distinta, con contacto:** una hermana con migajas y la otra con banquetes.
- **Comida distinta, sin contacto.**

El contacto es el del 067: cada 1.000 ticks, una copia de alguien de la otra hermana, en cada dirección. Sin contacto, la copia es de alguien del mismo mundo.

**Las medidas**, al final: qué parte de cada población desciende de viajeros, y cuántas de 1.000 crías entre hermanas pueden criar.

## Qué he visto antes de lanzar

En doce semillas de fuera (68981 a 68992) he mirado también las comparaciones principales:

- Con la misma comida hay más descendientes de viajeros que con comida distinta en 9 mundos, y 3 empatan.
- Las crías son más fértiles con la misma comida en 11 de 12.
- Con comida distinta, el contacto solo mejora la fertilidad en 4 de 12.
- Sin contacto, a la hermana de las migajas le va mejor en duelo con migajas que con banquetes en 10 mundos. Los otros 2 empatan.

El ensayo del 067 exageraba (12 de 12 se quedó en 103 de 150), así que espero menos que esto.

## Criterio

**Validez:** hacen falta 120 mundos con todas las medidas, y 80 sin empate en la primera prueba. **Control positivo:** cada una se adapta a lo suyo. Sin contacto, la hermana de las migajas compite mejor con migajas que con banquetes en al menos 7 de cada 10 mundos sin empate.

**Efecto mínimo que me importa:** 65 de cada 100 mundos; la potencia es del 91 % con 150 mundos y del 85 % con 120. La primera prueba tendrá menos por los empates.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera. Las dos comparan misma comida con comida distinta, con contacto:

1. **¿Hay más descendientes de viajeros con la misma comida?** Sumando las dos poblaciones. **Predigo** que sí.
2. **¿Son más fértiles las crías entre hermanas con la misma comida?** **Predigo** que sí.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | La comida distinta protege de los viajeros, y las hermanas se separan a pesar del contacto |
| Sí | Sin diferencia | Los viajeros no reemplazan, pero eso no cambia cuánto se entienden |
| Sin diferencia | Sí | Se separan más por otra razón, no por falta de reemplazos |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,15) da p < 0,025.

**Secundarias, sin umbral:** si con comida distinta el contacto todavía ayuda a entenderse, en qué dirección van los reemplazos, y la segunda prueba solo en los mundos donde cada una se adaptó a lo suyo.

## Límites conocidos

- No hay una versión con la misma comida y sin contacto. Si la comida distinta separa más por sí sola, la segunda prueba lo mezcla con el efecto de los viajeros.
- Las hermanas no se mezclan entre ellas: esto mide si podrían, no si lo harían.
- La fertilidad se prueba con las mismas escenas de laboratorio de siempre, con migajas.

## Ejecución

```sh
seq 68001 68150 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/068-cada-una-en-su-sitio/run.ts
node experiments/068-cada-una-en-su-sitio/analyze.ts
```

## Resultados

Ejecutado el 2026-12-27, con una parada por falta de memoria a los 64 mundos. Los ya guardados no se repitieron. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Hay 147 mundos válidos y 113 sin empate en la primera prueba. Cada hermana se adapta a lo suyo en 115 de 118.

1. **Con la misma comida hay más descendientes de viajeros:** en 103 de 113 mundos, p = 1e-20. Predicción cumplida.
2. **Y las crías entre hermanas son más fértiles:** en 107 de 147, p = 3e-8. Predicción cumplida.

| | Misma comida, con contacto | Comida distinta, con contacto | Comida distinta, sin contacto |
|---|---|---|---|
| Poblaciones formadas sobre todo por descendientes de viajeros | 142 de 294 | 53 de 294 | 21 de 294 |
| Crías fértiles entre hermanas (mediana) | 82 % | 65 % | 57 % |
| Crías fértiles dentro de una hermana (mediana) | 96 % | 94 % | 93 % |
| Mundos con menos de la mitad de crías fértiles | 11 | 38 | 57 |

Sin contacto, los "viajeros" son copias del mismo mundo.

**Secundarias:** con comida distinta el contacto todavía ayuda algo a entenderse, en 89 de 146 mundos (p = 0,01). Los reemplazos van en las dos direcciones: 29 en el mundo de las migajas y 24 en el de los banquetes. Solo en los mundos donde cada una se adaptó a lo suyo, la segunda prueba da 81 de 115.

## Conclusión

**Con una comida distinta en cada mundo, dos hermanas se separan más a pesar del contacto.** El viajero llega peor preparado y sus descendientes ocupan el otro mundo mucho menos.

No es una barrera completa. El viajero reemplaza a los locales en 53 de 294 poblaciones, más que una copia de casa, y el contacto sigue ayudando un poco.

Coincide con lo que Anderson y Harmon ya habían visto en organismos digitales: el ambiente distinto protege la separación. Aquí no hay un hallazgo nuevo, sino la misma idea en otro mundo artificial.

**Lo que no prueba:** que los viajeros expliquen toda la diferencia. Falta la versión con la misma comida y sin contacto, y la comida distinta puede separar más por sí sola.

**Siguiente paso posible:** poner a las dos hermanas en un mismo mundo con las dos comidas y dejar que se mezclen, para ver si siguen siendo dos.
