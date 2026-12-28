# 076: ¿Aparece sola?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En los experimentos anteriores, la costumbre de elegir a la pareja más parecida la ponía yo: uno de cada 20 miraba diez candidatos desde el principio. Si nadie elige y el número de candidatos puede cambiar poco a poco, ¿aparece sola? ¿Y si mirar cuesta energía?

## Antecedentes

Los del 071 y el 075. Que una preferencia así pueda evolucionar desde cero es una pregunta clásica en los modelos de especiación. No busco descubrirlo, sino ver si ocurre aquí.

## Diseño

300 mundos nuevos (semillas 76001 a 76300). Como en el 073: una sola familia, 65.000 ticks de pasado sin mezclarse, migajas como comida y accidentes. Después se mezclan siempre con alguien vivo de cualquier parte, durante 10.000 ticks.

Todos empiezan con un solo candidato, que es no elegir. La cría hereda el número de la madre o de la pareja, a cara o cruz. Una de cada 20 crías sale con uno más o uno menos, a partes iguales, y nunca con menos de uno.

Cuatro versiones, con los mismos fundadores:

| | Se queda con la más parecida | A ciegas: se queda con la primera |
|---|---|---|
| **Gratis** | Gratis | Gratis a ciegas |
| **Una unidad de energía por candidato, después del primero** | Pagando | Pagando a ciegas |

**Por qué hacen falta las versiones a ciegas:** como el número no puede bajar de uno, el azar solo ya lo hace subir. A ciegas se mira y se paga igual, pero elegir no sirve de nada.

**La medida:** el número medio de candidatos entre los vivos a los 10.000 ticks.

El núcleo no dejaba cambiar ese número ni elegir a ciegas. Lo he añadido, con sus tests.

## Qué he visto antes de lanzar

Doce semillas de fuera (76981 a 76992), que no se usan:

- Gratis, el número acaba más alto que a ciegas en 11 de 12 mundos.
- Pagando, acaba más alto que a ciegas en 11 de 12, por poco.
- Gratis, al final todavía parece estar subiendo. No espero ver dónde se para.

## Criterio

**Validez:** un mundo cuenta si queda alguien vivo al final en las cuatro versiones. Hacen falta 250.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **Gratis, ¿acaba el número más alto que a ciegas?** **Predigo** que sí.
2. **Pagando, ¿acaba más alto que a ciegas?** **Predigo** que sí.

**Efecto mínimo que me importa:** 60 de cada 100 mundos. La potencia es del 89 % con 300 mundos y del 80 % con 250.

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,10) da p < 0,025.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Elegir aparece solo, también cuando cuesta |
| Sí | No | Aparece solo si es gratis |
| No | Cualquiera | Se extiende si alguien la trae hecha, pero no aparece poco a poco |
| Otra cosa | | Se cuenta tal cual |

**Secundarias, sin umbral:** gratis contra pagando, cómo cambia el número con el tiempo, en cuántos mundos la mayoría mira a dos o más y a cinco o más, y los nacimientos.

## Límites conocidos

- Aparece el número, no la capacidad. Comparar programas y quedarse con el más parecido lo sigue poniendo el mundo.
- El número no está escrito en el programa de cada uno. Va aparte, y soy yo quien decide cómo cambia.
- Una sola familia y una sola comida.
- 10.000 ticks no bastan para saber en qué número se queda.

## Ejecución

```sh
seq 76001 76300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/076-aparece-sola/run.ts
node experiments/076-aparece-sola/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-28, sin paradas. Datos en `results.json`.

**Validez:** se cumple, los 300 mundos son válidos.

1. **Gratis, el número de candidatos acaba más alto que a ciegas:** en 282 de 300 mundos, p = 4e-62. Predicción cumplida.
2. **Pagando, también:** en 286 de 300, p = 4e-67. Predicción cumplida.

| Candidatos por madre (mediana de 300 mundos) | 1.000 ticks | 2.500 | 5.000 | 7.500 | 10.000 | Mundos donde la mayoría mira a cinco o más |
|---|---|---|---|---|---|---|
| Gratis | 1,5 | 2,1 | 3,2 | 4,1 | 4,7 | 167 |
| Gratis, a ciegas | 1,4 | 1,8 | 2,2 | 2,5 | 2,8 | 6 |
| Pagando | 1,4 | 1,9 | 2,4 | 2,7 | 2,9 | 4 |
| Pagando, a ciegas | 1,4 | 1,6 | 1,8 | 1,9 | 1,9 | 0 |

Todos empiezan en 1.

**Secundarias, sin umbral:**

- **El precio frena:** el número acaba más alto gratis que pagando en 286 de 300 mundos.
- **Pagar sin elegir perjudica:** a ciegas, acaba más alto gratis que pagando en 281 de 300.
- **Mirar a dos o más** es lo que hace la mayoría en los 300 mundos gratis, pero también en 290 a ciegas. Esa cuenta no distingue nada: el azar solo ya llega ahí.
- **Los nacimientos** son casi iguales en las cuatro versiones.

## Conclusión

**Elegir pareja por parecido aparece solo, poco a poco y sin que nadie lo traiga hecho.** También cuando cuesta, aunque entonces se queda en números bajos: unos tres candidatos en vez de casi cinco.

A los 10.000 ticks, pagando casi ha dejado de subir. Gratis sigue subiendo, así que no sé dónde se pararía.

**Lo que no prueba:** que estos programas inventen la preferencia. El mundo sabe comparar programas porque yo se lo enseñé, y el número va aparte del programa. Lo que evoluciona es cuánto se usa.

**Cierro aquí esta serie,** del 070 al 076: elegir a quien se te parece protege a las especialistas, se extiende, va más deprisa con otra familia, funciona en parte porque esquiva a las estériles, aguanta un precio pequeño y aparece solo.

**Siguiente paso posible:** juntar las dos mitades de la historia. Ver si, dejando que aparezca sola, llega a tiempo de proteger a dos especialistas.
