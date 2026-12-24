# 038: ¿Pagan algo los que viven en los dos sitios? Con mundos del mismo tamaño

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 037 las poblaciones de mundos mezclados no pierden contra los locales de ningún ambiente. Pero venían de un mundo el doble de grande, y eso parece ayudar por sí solo. Con especialistas de mundos igual de grandes, ¿aparece un coste?

## Diseño

80 comparaciones, una por semilla (35001 a 35080), entre poblaciones finales de mundos de 128 × 128:

- **Mezclada:** dos zonas, del 035.
- **De migajas:** el mundo de control del 035, migajas en todas partes.
- **De banquetes:** nuevo, banquetes en todas partes, evolucionado igual (`evolve.ts`).

Compiten como en el 034 y el 037: 50 contra 50, sin mutaciones, 5.000 ticks, en mundos de los dos ambientes, 6 repeticiones promediadas.

## Criterio

**Validez:** los dos especialistas grandes muestran ventaja local entre sí, como en el 034 (mayoría positiva, binomial, p < 0,05). Si no, no hay especialistas con los que comparar.

Dos pruebas principales, binomial bilateral, umbral p < 0,025 cada una:

1. **La mezclada contra los de migajas, con migajas.** **Predigo** que pierde.
2. **La mezclada contra los de banquetes, con banquetes.** **Predigo** que pierde.

| Resultado | Conclusión |
|---|---|
| Pierde las dos | Vivir en los dos sitios tiene un coste, y en el 037 lo tapaba el tamaño |
| Pierde una | Hay coste en ese ambiente; en el otro no se demuestra |
| No pierde ninguna | No se ve coste ni con mundos iguales: los generalistas valen tanto como los locales |

Con 80 comparaciones, una proporción real del 34 % se detectaría unas siete de cada diez veces. Un coste menor puede pasar desapercibido.

**Descriptivo:** la mezclada contra los visitantes de cada ambiente.

## Límites conocidos

- En el mundo mezclado, cada ambiente ocupa la mitad: tiene el mismo tamaño total que los otros, pero la mitad de sitio para adaptarse a cada comida. Un coste podría venir de ahí y no de tener que servir para las dos.
- Las poblaciones del 035 ya se han analizado; las primeras 40, también en el 037, contra otros rivales.

Sin piloto.

## Ejecución

```sh
D=experiments/038-mismo-tamano
seq 35001 35080 | xargs -P 4 -L 1 node --max-old-space-size=256 $D/evolve.ts
seq 35001 35080 | xargs -P 4 -L 1 node --max-old-space-size=256 $D/measure.ts
node $D/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`. El proceso se paró al principio por falta de memoria y se reanudó.

**Validez:** se cumple. Los especialistas grandes tienen ventaja local entre sí en 76 de 80 comparaciones (p = 3e-18, mediana 0,96).

| La mezclada gana a | Con migajas | p | Con banquetes | p |
|---|---|---|---|---|
| Los locales (principales) | 33 de 80 | 0,15 | 28 de 80 | 0,010 |
| Los visitantes | 64 de 80 | 6e-8 | 67 de 80 | 6e-10 |

## Conclusión

**Se cumple una predicción de dos.** Con banquetes, la mezclada pierde contra especialistas de un mundo igual de grande. Con migajas no se demuestra, aunque los datos apuntan al mismo lado. En el 037, la diferencia de tamaño tapaba este coste.

El coste es pequeño al lado de lo que gana: la mezclada supera a los visitantes en unas cuatro de cada cinco comparaciones en los dos ambientes. Son generalistas razonables, no perfectos.

Sigue sin saberse si el coste viene de tener que servir para las dos comidas o de disponer de la mitad de sitio para adaptarse a cada una.
