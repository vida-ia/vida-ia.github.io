# 075: ¿Y si elegir cuesta?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Desde el 070, mirar candidatos ha sido gratis. Es un límite que he repetido en cada experimento. ¿Aguanta la costumbre de elegir a la pareja más parecida cuando la madre paga energía por mirar? ¿A partir de qué precio desaparece?

## Antecedentes

La pregunta es conocida. [Otto, Servedio y Nuismer (2008)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2516082) concluyen, con modelos, que los costes de elegir pareja frenan la evolución de estas costumbres, pero no la impiden salvo que sean bastante grandes. Solo he leído fragmentos. No busco descubrirlo, sino saber qué precio es "bastante grande" en este mundo.

## Diseño

350 mundos nuevos (semillas 75001 a 75350). Como en el 073: una sola familia, 65.000 ticks de pasado sin mezclarse, migajas como comida y accidentes. Después se mezclan siempre con alguien vivo de cualquier parte, durante 2.500 ticks. Uno de cada 20 fundadores mira diez candidatos y elige a la más parecida. Las crías heredan la costumbre de la madre o de la pareja, a cara o cruz.

Quien elige paga en cada parto, después de dar a la cría su mitad de la energía. Cinco versiones, con los mismos fundadores:

| Versión | Energía por parto |
|---|---|
| Gratis | 0 |
| Barato | 3 |
| Intermedio | 5 |
| Caro | 9 |
| Marca: el rasgo raro no elige | 0 |

Para comparar: tras parir, a una madre le quedan de media unas 38 unidades. Barato es un 8 % de eso y caro, un 24 %.

Cada versión se repite cuatro veces con otro azar. **La medida:** la parte de la población con el rasgo raro a los 2.500 ticks, media de las cuatro.

El núcleo no sabía cobrar por mirar. Lo he añadido, con su test.

## Qué he visto antes de lanzar

Doce semillas de fuera (75981 a 75992), que no se usan. Con ellas elegí los precios:

- Con 9, 18, 36 y 72 por parto la costumbre desaparece casi siempre. Por eso probé después 1, 2, 3 y 5.
- De media acaba en el 35 % gratis, 33 % con 1, 28 % con 2, 17 % con 3, 10 % con 5 y 2 % con 9. La marca, en el 5 %.
- Gratis supera a barato en 9 de 12 mundos, barato a la marca en 9 de 12 y la marca a caro en 11 de 12.

## Criterio

**Validez:** un mundo cuenta si queda alguien vivo al final de todas las repeticiones. Hacen falta 300. **Control positivo:** gratis, la costumbre se extiende más que la marca en al menos 6 de cada 10 mundos sin empate.

Tres pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,0167 cada una. Los empates quedan fuera:

1. **¿Se extiende más gratis que barato?** **Predigo** que sí.
2. **¿Se extiende más barato que la marca?** **Predigo** que sí.
3. **¿Se extiende más la marca que caro?** **Predigo** que sí: a ese precio, elegir perjudica.

**Efecto mínimo que me importa:** 60 de cada 100 mundos. La potencia es del 91 % con 350 mundos y del 84 % con 300.

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,10) da p < 0,0167.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | Aguanta un precio pequeño y no uno grande. El límite está entre 3 y 9 |
| Sí | No | Sí | Ni el precio pequeño aguanta: solo se extiende si es casi gratis |
| No | Sí | Sí | Un precio pequeño no se nota y uno grande la hunde |
| Cualquiera | Cualquiera | No | Aguanta incluso el precio grande, o no se puede decidir |
| Otra cosa | | | Se cuenta tal cual |

**Secundarias, sin umbral:** el precio intermedio contra la marca, y cuántas veces la costumbre acaba siendo mayoría o desaparece en cada versión.

## Límites conocidos

- El precio lo pongo yo. No sale de cuánto cuesta de verdad encontrar pareja en este mundo.
- Paga la madre en cada parto y nunca la cría. Pagar tiempo, o arriesgarse a no encontrar a nadie, podría dar otra cosa.
- Todas miran diez. Quizá con un precio saldría a cuenta mirar menos, y aquí nadie puede cambiarlo.
- Una sola familia. El 072 indica que con otra la costumbre corre más, así que quizá aguantaría más.

## Ejecución

```sh
seq 75001 75350 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/075-elegir-cuesta/run.ts
node experiments/075-elegir-cuesta/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-28, sin paradas. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Los 350 mundos son válidos y, gratis, la costumbre gana a la marca en 337 de 350.

1. **Se extiende más gratis que barato:** en 312 de 350 mundos, p = 1e-54. Predicción cumplida.
2. **Barato, se extiende más que la marca:** en 242 de 348, p = 2e-13. Predicción cumplida.
3. **La marca se extiende más que caro:** en 291 de 338, p = 4e-44. Predicción cumplida.

| De 350 mundos, cuatro repeticiones cada uno | Energía por parto | Parte con el rasgo a los 2.500 ticks (mediana) | Media | Repeticiones donde es mayoría | Donde desaparece |
|---|---|---|---|---|---|
| Gratis | 0 | 29 % | 36 % | 474 de 1.400 | 310 |
| Barato | 3 | 8 % | 15 % | 149 | 595 |
| Intermedio | 5 | 3 % | 8 % | 81 | 751 |
| Caro | 9 | 0 % | 2 % | 18 | 1.095 |
| Marca | 0 | 4 % | 5 % | 0 | 671 |

Todas empiezan en el 5 %. Tras parir, a una madre le quedan de media 38 unidades.

**Secundaria, sin umbral:** con el precio intermedio, la costumbre y la marca quedan en tablas: 160 de 342 mundos. Las medias y las medianas no dicen lo mismo, porque la costumbre desaparece más a menudo que la marca pero a veces arrasa.

## Conclusión

**La costumbre de elegir aguanta un precio pequeño, y no uno grande.** El límite está alrededor de 5 unidades por parto, más o menos la octava parte de lo que le queda a una madre después de parir.

Encaja con lo que dice la teoría: el coste frena, y solo impide si es bastante grande. Aquí no hace falta mucho para que lo sea. Con 3 unidades la costumbre ya pierde más de la mitad de su terreno.

**Lo que no prueba:** que elegir sea viable en un mundo donde buscar cueste lo que tenga que costar. El precio lo puse yo.

**Siguiente paso posible:** que el número de candidatos pueda cambiar solo, empezando por nadie que elija, para ver si la costumbre aparece y dónde se queda.
