# 080: ¿Y con mucho más tiempo?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 079, dos familias que ya no se mezclaban se deshacían si les quitaba la costumbre de elegir a la pareja más parecida. ¿Era pronto? Si pasan mucho más tiempo separadas por esa costumbre, ¿llegan a no necesitarla?

Es la pregunta del andamio: una costumbre que separa a dos familias el tiempo suficiente para que ya no puedan mezclarse.

## Antecedentes

El 066 y el 079. En el 066, la fertilidad de las crías cruzadas bajaba con el tiempo, y no pude decidir si la bajada se frenaba. No he buscado trabajos nuevos para este experimento.

## Diseño

Los mismos 104 mundos del 079, repetidos hasta el punto en que allí quitaba la costumbre. El programa comprueba que son idénticos a los del 078. Desde ahí:

1. **40.000 ticks más con la costumbre.** Es lo que pasaron separadas sin mezclarse antes de juntarse.
2. **10.000 ticks sin ella,** como en el 079: la pareja es la primera que se encuentra, de cualquiera de las dos mitades.

Se compara cada mundo consigo mismo: con el resultado del 079, donde la costumbre se quitaba sin esos 40.000 ticks.

**Las medidas** son las del 079: la ventaja en casa al final, y la fertilidad de las crías cruzadas justo antes de quitar la costumbre.

## Qué he visto antes de lanzar

Los resultados del 079, que son la mitad de la comparación, y diez mundos de ensayo que no se usan:

- La ventaja sin la costumbre es mayor después del tiempo extra en 4 de 9 mundos.
- La fertilidad de las crías cruzadas casi no se mueve. Es menor en 2 de 7 mundos sin empate.

También probé una versión con las familias aparte durante el tiempo extra. La quité: no hace falta para la pregunta y duplicaba el cálculo.

## Criterio

**Validez:** hacen falta 90 mundos con las dos mitades vivas al quitar la costumbre y todos los duelos terminados.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **¿Aguantan mejor sin la costumbre después del tiempo extra?** **Predigo** que no hay diferencia que importe.
2. **¿Son menos fértiles sus crías cruzadas después del tiempo extra?** **Predigo** que no hay diferencia que importe.

"Sin diferencia" exige la prueba de equivalencia, con margen de 0,20 y p < 0,025.

**Efecto mínimo que me importa:** 70 de cada 100 mundos. Con 90 mundos sin empate, la potencia es del 93 % para verlo y del 93 % para descartarlo si no lo hay. Con 80, del 91 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sin diferencia | Sin diferencia | En este tiempo, elegir no hace de andamio: separa mientras dura |
| Sí, mejor | Sí, menos | El andamio funciona: con tiempo, dejan de poder mezclarse |
| Sin diferencia | Sí, menos | Se cruzan peor, pero eso no las protege, como en el 079 |
| Otra cosa | | Se cuenta tal cual |

**Secundarias, sin umbral:** cuántas siguen siendo dos especialistas en cada caso, mitades vacías y cuánto cambia la fertilidad.

## Límites conocidos

- Son mundos escogidos, los mismos del 079, y ya conozco la mitad de los datos.
- 40.000 ticks más es mucho para mis experimentos y puede ser muy poco para esto.
- El margen es más ancho que en el 078 (0,20 en vez de 0,15), porque solo hay 104 mundos.
- La fertilidad se mide con 300 crías por mundo: un cambio pequeño no se ve.

## Ejecución

```sh
node experiments/079-sin-la-costumbre/seeds.ts | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/080-andamio/run.ts
node experiments/080-andamio/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Los 104 mundos son idénticos a los del 078 y 100 son válidos.

1. **¿Aguantan mejor sin la costumbre después del tiempo extra?** En 35 de 70 mundos sin empate: la mitad exacta. La prueba de equivalencia da p = 0,0004. Predicción cumplida.
2. **¿Son menos fértiles sus crías cruzadas?** En 42 de 88. Equivalencia, p = 0,0004. Predicción cumplida.

| De 100 mundos | Se la quito enseguida (079) | Se la quito 40.000 ticks después |
|---|---|---|
| Siguen siendo dos especialistas (al menos 0,3) | 41 | 45 |
| Ventaja en casa (mediana) | 0,18 | 0,16 |
| Una mitad vacía | 16 | 18 |
| Crías cruzadas que pueden criar (mediana) | 61 % | 60 % |

**Secundarias, sin umbral:** antes de quitarles la costumbre, 99 de 100 seguían siendo dos especialistas. En la mitad de los mundos, la fertilidad de las crías cruzadas cambió como mucho en un punto, más o menos.

## Conclusión

**Elegir no hace de andamio, al menos en este tiempo: separa mientras dura.** Tras 40.000 ticks más sin apenas mezclarse, las familias son tan compatibles como antes, y al quitarles la costumbre se deshacen igual.

Lo llamativo es que la incompatibilidad se ha parado. En el 066, 40.000 ticks separadas bastaron para que las crías cruzadas salieran peor. Aquí, otros tantos no añaden nada.

**Lo que no prueba:**

- Que nunca vaya a pasar. Puede hacer falta mucho más tiempo, o cambios que en estos mundos casi no ocurren.
- Por qué se para. En el 066 cada cría tenía un solo padre y aquí todas se mezclan dentro de su familia. Quizá mezclarse en casa obliga a que los programas sigan encajando entre sí. No lo he probado.

**Siguiente paso posible:** justo eso, comparar familias separadas que se mezclan en casa con otras que no.
