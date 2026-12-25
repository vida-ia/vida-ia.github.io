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
