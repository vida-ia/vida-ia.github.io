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
