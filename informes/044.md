# 044: El mismo mundo, dos futuros

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

1. ¿Se repite con mundos nuevos la relación del 043 entre cómo compiten dos poblaciones al abrir la barrera y lo que pasa después?
2. ¿Cuánto está decidido al abrirla y cuánto es suerte?

## Diseño

180 semillas nuevas (44001 a 44180), con barrera hasta el tick 100.000, como en el 041. Al llegar se hacen los trasplantes de siempre. Los mundos con ventaja ≥ 0,3 siguen, con paso libre, hasta el 200.000. **Cada uno lo hace dos veces:** las mismas criaturas en las mismas casillas, con la misma comida, y solo cambia el azar posterior. En el segundo futuro se saca un número aleatorio de más al abrir.

Las definiciones son las del 042 y el 043: sustitución, defensa más débil y fuerza global.

## Criterio

**Validez:** al menos 80 mundos separados al abrir. Los dos futuros deben partir del mismo mundo; si no, el programa se para.

Tres pruebas principales, bilaterales, umbral p < 0,0167 cada una:

1. **Defensa más débil,** primer futuro: mundos donde quedan las dos frente a sustituidos (permutación). **Predigo** que es mayor donde quedan las dos.
2. **Fuerza global del lado de migajas,** primer futuro: sustituidos donde gana ese lado frente a donde gana el otro (permutación). **Predigo** que es mayor donde gana.
3. **Los dos futuros del mismo mundo:** ¿hay más sustitución en el segundo cuando la hubo en el primero? (Fisher). **Predigo** que sí, pero que muchos mundos acabarán de forma distinta.

| Resultado | Conclusión |
|---|---|
| 1 o 2 se repiten | Esa relación del 043 es firme |
| 1 o 2 no se repiten | No se confirma, y el 043 queda como pista |
| 3, más de lo que daría el azar | El estado al abrir influye en si aguantan las dos |
| 3, sin diferencia | No hay indicios de que el estado al abrir decida: el mismo mundo puede acabar de las dos formas |

**Descriptivo:** en cuántos mundos coinciden los dos futuros y cuántos coincidirían por azar; en los sustituidos en ambos, si gana el mismo lado; y las pruebas 1 y 2 en el segundo futuro, que no es una réplica independiente.

## Límites conocidos

- Con unos 100 mundos separados se detectaría casi siempre una relación como la de las pruebas 1 y 2 del 043. En la 3, solo una coincidencia clara.
- Dos futuros por mundo dicen si hay influencia, no la probabilidad de cada mundo.

Una ejecución de prueba con las semillas 44900 a 44903, fuera del rango, comprueba que el programa funciona. No se usan en el análisis.

## Ejecución

```sh
seq 44001 44180 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/044-dos-futuros/run.ts
node experiments/044-dos-futuros/analyze.ts
```

## Resultados

Ejecutado el 2026-12-23. Datos en `results.json`. Se paró una vez por falta de memoria y se completaron los mundos que faltaban, con 3 procesos en vez de 4.

**Validez:** se cumple. De 180 mundos, 114 están separados al abrir, y en todos los dos futuros parten del mismo mundo.

| Prueba, primer futuro | Medianas | Superioridad | p |
|---|---|---|---|
| 1. Defensa más débil: quedan las dos (49) frente a sustituidos (65) | 0,89 y 0,79 | 0,64 | 0,009 |
| 2. Fuerza global de migajas: gana ese lado (32) frente al otro (33) | 1,00 y 1,00 | 0,55 | 0,51 |

| 3. Los dos futuros | Segundo: una sustituye | Segundo: quedan las dos |
|---|---|---|
| **Primero: una sustituye** | 49 | 16 |
| **Primero: quedan las dos** | 20 | 29 |

p = 0,0002. Los dos futuros coinciden en 78 de 114 mundos (68 %); por azar serían el 51 %.

## Conclusión

**Se cumplen dos predicciones de tres.**

- **La primera relación del 043 es firme:** las dos poblaciones aguantan más cuando la que peor se defiende gana en su casa por mucho.
- **La segunda no se confirma.** Medir quién es más fuerte en conjunto no anticipa quién se queda. El resultado del 043 queda como pista fallida.
- **El estado al abrir influye, pero no decide.** En 36 de 114 mundos, las mismas criaturas en las mismas casillas acaban de una forma en un futuro y de otra en el otro.

**Descriptivo:**

- En los 49 mundos sustituidos en los dos futuros gana el mismo lado en 35 (p = 0,004, calculado después). Quién gana también parece depender del estado al abrir, pero de algo que mi medida no recoge.
- El segundo futuro da lo mismo en las dos primeras pruebas (p = 0,01 y 0,58).
- En 110 de los 114 mundos las dos poblaciones ganaban en su casa. Sigue sin servir como frontera.
