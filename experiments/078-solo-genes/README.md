# 078: ¿Y si solo cruzan los genes?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 077, las familias especialistas se perdían por dos vías a la vez: una echaba a la otra de su mitad, o los genes del otro lado las deshacían. Aquí quito la primera. Nadie puede pasar a la otra mitad, pero la pareja puede ser de cualquiera de las dos. ¿Elegir a la más parecida basta para que sigan siendo especialistas?

## Antecedentes

Los del 069, el 070 y el 077. No he buscado trabajos nuevos para este experimento.

## Diseño

El del 077, con 240 parejas nuevas de familias hermanas (semillas 78001 a 78240) y un cambio: la barrera no deja pasar a nadie. Cada familia pasa los últimos 25.000 ticks en su mitad, con su comida. Como allí, solo siguen las parejas que llegan siendo dos especialistas, con ventaja en casa de al menos 0,3.

Cinco versiones, con los mismos fundadores:

| Versión | Pareja posible | Candidatos al empezar | Después |
|---|---|---|---|
| **Aparte** | Solo de su mitad | No se elige | |
| **A ciegas** | De las dos | 1 | El número cambia, pero se queda con la primera |
| **Tarde** | De las dos | 1 | El número cambia y se queda con la más parecida |
| **Preparadas** | De las dos | Los que cada una trae de casa | Igual que "Tarde" |
| **Diez** | De las dos | 10 | Fijo |

**La medida** es la ventaja en casa al final: lo que ganan los de una mitad contra los de la otra con migajas, menos lo que ganan con banquetes. Vale 1 con dos especialistas perfectas y 0 si no las hay. Si una mitad se queda vacía, cuenta como 0.

## Qué he visto antes de lanzar

Las 16 parejas de especialistas del ensayo del 077 (entre las semillas 77969 y 77992), que no se usan:

- La ventaja es mayor aparte que a ciegas en 13 de 14 mundos sin empate, preparadas que tarde en 10 de 12, y tarde que a ciegas en 7 de 14.
- Una mitad se vació a ciegas en 3 mundos y tarde en 1.
- En casi todos los mundos con preparadas o con diez, las parejas del otro lado bajan de la mitad a menos del 5 %. Los genes dejan de cruzar sin que nadie lo prohíba.

## Criterio

**Validez:** hacen falta 150 parejas de especialistas con los duelos terminados. **Control positivo:** la ventaja es mayor aparte que a ciegas, p < 0,05.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **¿Es mayor la ventaja tarde que a ciegas?** **Predigo** que no hay diferencia que importe, según la prueba de equivalencia (margen de 0,15, p < 0,025).
2. **¿Es mayor preparadas que tarde?** **Predigo** que sí.

**Efecto mínimo que me importa:** 65 de cada 100 mundos. Con 150 mundos sin empate, la potencia es del 91 % para verlo y del 91 % para descartarlo si no lo hay.

| 1 | 2 | Lectura |
|---|---|---|
| Sin diferencia | Sí | Frente a los genes, la costumbre solo sirve si ya estaba |
| Sí | Sí | También sirve si aparece después, pero menos |
| Sí | Sin diferencia | Llega a tiempo: sin nadie que las eche, tienen margen |
| Otra cosa | | Se cuenta tal cual |

**Secundarias, sin umbral:**

- Aparte contra preparadas: si elegir iguala a que no crucen genes.
- Cuántas parejas vienen de la otra mitad en cada momento, y en cuántos mundos bajan de 1 de cada 100 en los últimos 10.000 ticks con las dos mitades vivas.
- Mundos con una mitad vacía.

## Límites conocidos

- Que nadie cruce y los genes sí es artificial. Se parece al polen, pero lo elijo para separar las dos vías.
- Comparar programas lo sigue poniendo el mundo, y mirar candidatos es gratis.
- Que no elijan a los del otro lado no quiere decir que no puedan mezclarse con ellos.

## Ejecución

```sh
seq 78001 78240 | xargs -P 6 -L 1 node --max-old-space-size=256 experiments/078-solo-genes/run.ts
node experiments/078-solo-genes/analyze.ts
```

## Resultados

Ejecutado entre el 2026-12-28 y el 29. El portátil se quedó sin corriente con 154 mundos hechos, y el resto se calculó después con la misma orden. Cada mundo depende solo de su semilla. Datos en `results.json`.

**Validez y control positivo:** se cumplen. De 240 parejas, 154 llegan siendo dos especialistas y 152 son válidas, por poco: pedía 150. La ventaja en casa es mayor aparte que a ciegas en 108 de 126 mundos.

1. **Tarde es mayor que a ciegas:** en 71 de 110 mundos, p = 0,003. **Predicción fallida:** había dicho que no habría diferencia que importara.
2. **Preparadas es mayor que tarde:** en 83 de 107, p = 9e-9. Predicción cumplida.

| De 152 mundos | Aparte | A ciegas | Tarde | Preparadas | Diez |
|---|---|---|---|---|---|
| Ventaja en casa (mediana) | 1,00 | 0,00 | 0,07 | 1,00 | 1,00 |
| Siguen siendo dos especialistas (al menos 0,3) | 111 | 49 | 58 | 110 | 121 |
| Una mitad vacía | 9 | 39 | 30 | 12 | 11 |
| Menos de 1 pareja de cada 100 viene del otro lado | 143 | 0 | 41 | 111 | 118 |

| Parejas del otro lado (mediana) | 0 a 1.000 ticks | A 2.500 | A 5.000 | A 10.000 | A 15.000 | A 25.000 |
|---|---|---|---|---|---|---|
| A ciegas | 45 % | 50 % | 50 % | 50 % | 50 % | 50 % |
| Tarde | 41 % | 36 % | 27 % | 13 % | 4 % | 1,7 % |
| Preparadas | 2,7 % | 1,2 % | 0,7 % | 0,5 % | 0,3 % | 0,2 % |

Cada columna mide desde la anterior.

**Secundarias, sin umbral:**

- **Preparadas contra aparte:** no veo diferencia (aparte es mayor en 41 de 73), pero tampoco puedo descartarla: la prueba de equivalencia da p = 0,07.
- **Los genes de fuera también vacían mundos.** A ciegas, una mitad se queda sin nadie en 39 de 152; aparte, en 9.
- **La puerta, si se cierra, no se vuelve a abrir** (visto después). En los 100 mundos con preparadas donde ya casi no cruzaban genes entre los 5.000 y los 10.000 ticks, tampoco cruzaban al final. Con diez, en 118 de 125.

## Conclusión

**Elegir a quien se te parece basta para cortar el paso de genes entre dos familias, sin que nadie lo prohíba.** Si cada una trae la costumbre de casa, siguen siendo dos especialistas en 110 de 152 mundos, casi los mismos que si no cruzara ningún gen (111).

Si la costumbre aparece después, también ayuda, aunque menos. Yo había predicho que no. La puerta acaba cerrándose en muchos mundos, pero tarda, y para entonces la especialización suele estar deshecha: 58 mundos con dos especialistas contra 49 a ciegas.

**Lo que no prueba:**

- Que sean dos especies. No se eligen, pero no he mirado si todavía podrían mezclarse.
- Que preparadas sea igual que aparte. Se parecen mucho, pero la prueba no llega.

**Siguiente paso posible:** quitarles la costumbre cuando la puerta ya está cerrada. Si vuelven a mezclarse y se deshacen, lo único que las separaba era elegir.
