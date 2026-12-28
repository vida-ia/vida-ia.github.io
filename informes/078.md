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
