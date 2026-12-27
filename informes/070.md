# 070: ¿Y si cada una elige a quien se le parece?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 069, mezclarse siempre con cualquiera deshacía a las dos especialistas, y mezclarse solo con los de la propia mitad no. Pero esa regla la imponía yo, mirando dónde vive cada uno. ¿Basta con que cada madre prefiera a quien se le parece, sin saber de dónde viene?

## Antecedentes

Es otra pregunta vieja. [Butlin y otros (2021)](https://eprints.whiterose.ac.uk/174599/1/evo.14235.pdf) repasan el modelo de Felsenstein de 1981: preferir a los parecidos es una regla que sirve igual para los dos grupos, así que el intercambio de genes no la deshace. En Avida, [Canino-Koning, Keagy y Ofria (2017)](https://project.inria.fr/ecal2017/?p=512) vieron que elegir pareja reduce los cruces entre poblaciones. De los dos trabajos solo he leído resúmenes o fragmentos.

Aquí la preferencia la pongo yo y es igual para todos. No pregunto si evoluciona, sino si sirve.

## Diseño

El del 069, con 150 mundos nuevos (semillas 70001 a 70150): 25.000 ticks de pasado común, 40.000 separadas con comidas distintas y 25.000 juntas, cada una en su mitad, con la barrera que solo deja pasar 1 de cada 100 cruces.

El último paso tiene cuatro versiones que empiezan igual. En las tres últimas, todas las crías se mezclan:

- **Sin mezcla:** un solo padre.
- **Uno:** la pareja es alguien vivo al azar de todo el mundo.
- **La más parecida de dos** al azar.
- **La más parecida de diez** al azar.

**El parecido** es la proporción de instrucciones idénticas en el mismo sitio, sobre el programa más largo. Es la misma alineación que usa la mezcla. La madre y los muertos no cuentan como candidatos.

**Las medidas** son dos:

- **Quedan las dos familias:** la línea de madres de cada hermana tiene más de la mitad de su lado.
- **Ventaja en casa,** como en el 069: lo que ganan los de una mitad contra los de la otra con migajas, menos lo que ganan con banquetes.

## Qué he visto antes de lanzar

Doce semillas de fuera (70981 a 70992), 11 válidas:

- La ventaja en casa, que iba a ser la única medida, es mayor eligiendo entre diez que con uno en solo 5 de 11.
- Mundo a mundo se ven dos casos. En los tres donde quedan las dos familias eligiendo entre diez, solo del 2 al 6 % de las parejas vienen de la otra mitad, y la ventaja es de 0,91 o más. En los demás, una familia lo ocupa todo, los de las dos mitades se parecen y casi la mitad de las parejas siguen viniendo del otro lado.
- Las dos familias quedan en 3 mundos eligiendo entre diez y en 1 con uno.

Por eso la primera prueba pasa a ser si quedan las dos familias. La cambié después de ver estos datos, y estas semillas no se usan.

## Criterio

**Validez:** hacen falta 120 mundos con todos los duelos terminados. **Control positivo:** antes de juntarse, la ventaja en casa es positiva en al menos 7 de cada 10 mundos sin empate.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera. Las dos comparan elegir entre diez con uno al azar:

1. **¿Quedan más a menudo las dos familias?** Cuentan los mundos donde quedan en una versión y no en la otra. **Predigo** que sí.
2. **¿Es mayor la ventaja en casa?** **Predigo** que sí, con poca confianza: el ensayo no lo apoya, y la elección solo parece servir donde quedan las dos familias.

**Efecto mínimo que me importa:** en la primera, que queden solo eligiendo en el 20 % de los mundos y solo con uno en el 5 %; la potencia es del 85 % con 120 mundos y del 93 % con 150. En la segunda, 65 de cada 100 mundos; 85 % con 120 y 91 % con 140.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Preferir a los parecidos basta para proteger mejor a las dos especialistas |
| Sí | Sin diferencia o sin decidir | Protege a las dos familias, pero no se nota en el conjunto de los mundos |
| Sin decidir | Sí | Se conserva mejor la especialización por otra vía |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo se puede concluir en la segunda, con la prueba de equivalencia (margen de 0,15) y p < 0,025. En la primera, si no hay diferencia clara, quedará sin decidir.

**Secundarias, sin umbral:**

- Las demás comparaciones entre versiones, sobre todo si basta con elegir entre dos.
- Cuántas parejas vienen de la otra mitad, donde quedan las dos familias y donde no.
- De los mundos con una sola familia, en cuántos vuelve a haber dos especialistas (ventaja de al menos 0,3). Es la pista que dejó el 069: allí fueron 44 de 88 sin mezcla y 26 de 131 con cualquiera.

## Límites conocidos

- La línea de madres dice quién fue la madre, no de quién son los genes.
- Comparar solo los mundos con una sola familia no es una comparación limpia: no son los mismos mundos en cada versión.
- El parecido cuenta también instrucciones que no hacen nada, y nadie paga por buscar pareja.
- Elegir a alguien parecido también hace que mezclarse cambie menos cosas. El 069 indica que mezclarse en casa apenas daña, pero aquí no lo separo.
- La barrera la pongo yo.

## Ejecución

```sh
seq 70001 70150 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/070-elegir-pareja/run.ts
node experiments/070-elegir-pareja/analyze.ts
```

## Resultados

Ejecutado el 2026-12-27, sin paradas. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Hay 144 mundos válidos, y las hermanas llegan siendo especialistas en 122 de 125 sin empate.

1. **Eligiendo entre diez quedan más a menudo las dos familias:** de los 45 mundos donde solo quedan en una de las dos versiones, 42 son a favor de elegir, p = 9e-10. Predicción cumplida.
2. **Y la ventaja en casa es mayor:** en 96 de 143, p = 5e-5. Predicción cumplida.

| De 144 mundos | Sin mezcla | Uno al azar | La más parecida de dos | La más parecida de diez |
|---|---|---|---|---|
| Quedan las dos familias | 62 | 7 | 9 | 46 |
| Ventaja en casa (mediana) | 0,81 | 0,13 | 0,10 | 0,20 |
| Mundos con ventaja de al menos 0,3 | 102 | 50 | 36 | 60 |
| Una sola familia ocupa casi todo | 78 | 128 | 131 | 92 |
| De esos, vuelve a haber dos especialistas | 40 | 43 | 27 | 12 |

**Secundarias, sin umbral:**

- **Elegir entre dos no se nota.** Las dos familias quedan casi igual de poco que con uno al azar (6 contra 4 mundos). En la ventaja en casa, 76 de 142, y la prueba de equivalencia da p = 0,003.
- **Elegir entre diez no iguala a no mezclarse.** Sin mezcla quedan más a menudo las dos familias (21 contra 5 mundos) y la ventaja es mayor en 96 de 131.
- **De dónde viene la pareja, eligiendo entre diez:** donde quedan las dos familias, un 5 % viene de la otra mitad. Donde no, un 45 %.
- **La pista del 069 va en la misma dirección:** con una sola familia, vuelve a haber dos especialistas en 40 de 78 mundos sin mezcla y en 43 de 128 con uno al azar. Eligiendo entre diez son todavía menos, 12 de 92.

## Conclusión

**Preferir a quien se te parece protege a las dos especialistas, sin que nadie sepa de dónde viene el otro.** Pero hay que poder elegir bastante: entre diez se nota y entre dos no.

Protege la diferencia que ya existe. Si una familia lo ocupa todo, los de las dos mitades se parecen, la mitad de los genes sigue cruzando y casi nunca vuelven a aparecer dos especialistas. Por eso elegir ayuda, pero queda lejos de no mezclarse.

Encaja con lo que dice la teoría sobre preferir a los parecidos. Aquí se cumple con programas.

**Lo que no prueba:**

- Que elegir impida volver a dividirse. El 12 de 92 llama la atención, pero en cada versión son mundos distintos: elegir deja fuera de esa cuenta justo los mundos donde sobreviven las dos familias.
- Que una preferencia así aparezca sola. Aquí es gratis, la pongo yo y todos la tienen.

**Siguiente paso posible:** que la preferencia se herede y pueda cambiar, para ver si aparece cuando mezclarse con los del otro lado sale caro.
