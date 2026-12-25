# 056: ¿Puede un estéril invadir una población fértil?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 055, los nacimientos se hundían cuando cualquiera podía ser pareja, y no cuando solo podían serlo los que crían. Lo expliqué así: prestar un trozo de programa es gratis, y los estériles se extienden prestando. Pero no he visto a ninguno hacerlo. Si la explicación es buena, unos pocos estériles soltados en una población fértil deberían ir a más.

## Qué se sabe ya

Visto después del 055 (`../055-padres-que-crian/explore.ts`): en las poblaciones de "cualquiera", casi nadie cría ni empezando con 10.000 de energía (mediana del 8 %, frente al 73 % con un padre). No es que esperen. Pero el 90 % conserva la instrucción de reproducirse: su programa ya no llega a ella. Aquí uso una esterilidad más simple de contar, y no es exactamente la misma.

## Diseño

Las 90 poblaciones finales de "solo quien cría" del 055 (semillas 55001 a 55090): son fértiles y están acostumbradas a mezclarse. De cada una salen 1.200 fundadores en un mundo lleno, sin comida inicial. A 120 de ellos, el 10 %, se les anula la instrucción de reproducirse sin tocar nada más.

**Sin mutación:** la esterilidad solo puede extenderse heredándose. Los mismos fundadores, en los mismos sitios, siguen 30.000 ticks con tres reglas:

- **Sin mezcla:** cada cría hereda de un solo padre.
- **Solo quien cría** puede ser pareja.
- **Cualquiera** de los vivos puede serlo.

**La medida** es la proporción de vivos sin ninguna instrucción de reproducirse, al principio y en el tick 30.000. Al principio puede pasar del 10 %, porque algunos ya no la tenían.

Antes de lanzar solo he medido cuánto tarda, en una población de fuera, sin mirar qué salió.

## Criterio

**Control positivo y validez:** sin mezcla, la proporción de estériles baja en al menos 7 de cada 10 mundos, porque no dejan hijos. Si no, la medida no sirve. Hacen falta 75 mundos sin extinciones.

**Efecto mínimo que me importa:** 7 de cada 10 mundos; la potencia es del 93 %.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **¿Invaden?** Con "cualquiera", la proporción de estériles sube. **Predigo** que sí, en más de la mitad de los mundos.
2. **¿Es por la regla?** Sube más con "cualquiera" que con "solo quien cría". **Predigo** que sí.

| 1 | 2 | Lectura |
|---|---|---|
| Sube | Sí | Los estériles invaden prestando: la explicación del 055 se sostiene |
| Baja | Sí | Prestar los frena al desaparecer, pero no les basta para invadir. La explicación del 055 se queda corta |
| Baja | No | La explicación está mal |
| Otra cosa | | Se cuenta tal cual |

**Secundarias, sin umbral:** lo mismo con "solo quien cría", la proporción en los ticks 1.000, 3.000 y 10.000, y los nacimientos.

## Límites conocidos

- Son poblaciones del 055, ya usadas. Es una pregunta nueva, no una réplica.
- Anular la instrucción es una forma de ser estéril. Las del 055 lo eran casi siempre de otra manera.
- Mezclar programas distintos también puede dejar estériles que sí tienen la instrucción. Esos no se cuentan.

## Ejecución

Necesita antes los programas finales del 055, en `runs/055`.

```sh
seq 55001 55090 | xargs -P 2 -L 1 node --max-old-space-size=256 experiments/056-invasion-esteril/run.ts
node experiments/056-invasion-esteril/analyze.ts
```

## Resultados

Ejecutado el 2026-12-25. Datos en `results.json`.

**Validez y control positivo:** se cumplen. No hubo extinciones, y sin mezcla la proporción de estériles baja en 84 de 90 mundos.

1. **No invaden:** con "cualquiera", la proporción de estériles sube solo en 33 de 90 mundos, p = 0,015, por debajo del umbral pero en sentido contrario. Predicción fallida.
2. **Pero la regla importa:** acaba más alta con "cualquiera" que con "solo quien cría" en 69 de 85 mundos, p = 5 × 10⁻⁹, con 5 empates. Predicción cumplida.

| Proporción de estériles (mediana) | Al principio | 1.000 | 3.000 | 10.000 | 30.000 |
|---|---|---|---|---|---|
| Sin mezcla | 12 % | 3 % | 2 % | 1 % | 1 % |
| Solo quien cría | 12 % | 3 % | 2 % | 1 % | 1 % |
| Cualquiera | 12 % | 9 % | 10 % | 12 % | 10 % |

Con "solo quien cría" sube en 7 de 90 mundos.

## Conclusión

**Es la segunda fila de la tabla: prestar los frena al desaparecer, pero no les basta para invadir.** Donde solo prestan los que crían, los estériles casi desaparecen. Donde presta cualquiera, muchos aguantan sin tener hijos propios. Aun así, lo normal es que vayan a menos, no a más.

**Mi explicación del 055 se queda corta.** Sigue en pie que importa quién puede prestar, porque ese resultado es de 90 de 90. Lo que no se sostiene es que baste con soltar a unos estériles para que se adueñen de la población.

**Visto después:** con "cualquiera" nacen cinco veces menos crías que en los otros dos (medianas), también aquí, sin mutación y con solo un 10 % de estériles de este tipo. Tiene que haber otra esterilidad que no estoy contando: la de los programas que conservan la instrucción y no llegan a ella. Quizá sea la mezcla la que los crea, y la regla la que impide limpiarlos. Es una idea nueva, sin probar.

**Siguiente paso posible:** contar estériles por lo que hacen, no por si les falta la instrucción, y separar cuántos crea la mezcla de cuántos se heredan.
