# 037: ¿Quién vive en los mundos mezclados?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

Con las dos zonas y paso libre, lo normal es que los de un lado y los del otro valgan lo mismo (035). ¿Son generalistas, que se defienden en los dos sitios sin ser los mejores en ninguno, o un tipo de especialista que ha ocupado todo el mundo?

## Diseño

No se evoluciona nada: se usan poblaciones finales ya guardadas. 40 comparaciones, una por cada mundo de dos zonas del 035 (35001 a 35040) con una pareja del 034 (34001 a 34040).

- **Mezclada:** 50 vivos al azar de todo el mundo de dos zonas.
- **Locales:** 50 de la población criada aparte en ese ambiente.
- **Visitantes:** 50 de la criada aparte en el ambiente contrario.

Compiten como en el 034: sin mutaciones, 5.000 ticks, en los dos ambientes, 6 repeticiones promediadas. La unidad es la comparación.

**Control del tamaño:** el mundo mezclado es el doble de grande, y eso puede dar mejores organismos por sí solo. Se hace lo mismo con los mundos de control del 035, igual de grandes pero con migajas en todas partes, contra los locales de migajas.

## Criterio

Dos pruebas principales, binomial bilateral, umbral p < 0,025 cada una:

1. **La mezclada contra los locales, con migajas.** **Predigo** que pierde.
2. **La mezclada contra los locales, con banquetes.** **Predigo** que pierde.

Dos secundarias, con el mismo umbral: la mezclada contra los visitantes en cada ambiente. **Predigo** que gana las dos.

| Principales | Secundarias | Conclusión |
|---|---|---|
| Pierde las dos | Gana las dos | Generalistas: valen para todo, pero pagan por ello |
| Pierde una sola | | Se parecen al especialista del ambiente en el que no pierden |
| No pierde ninguna | | No se ve que vivir en los dos sitios tenga un coste |
| Otra combinación | | Se describe sin ponerle nombre |

**Descriptivo:** el control del tamaño. Si el mundo grande da mejores organismos y aun así la mezclada pierde, el tamaño no lo explica.

## Límites conocidos

- Se muestrea el mundo mezclado entero. En la minoría con dos poblaciones distintas, la muestra lleva de las dos y una parte sobra en cada ambiente.
- Los mundos del 034 y el 035 ya se han analizado, aunque no con esta comparación.
- Los locales no conviven nunca con la mezclada durante su evolución.

## Piloto

Con los 12 mundos de los pilotos: la mezclada gana a los locales en 3 de 12 con migajas y en 4 de 12 con banquetes. El control del tamaño gana en 9 de 12. Contra los visitantes no se miró.

## Ejecución

```sh
seq 1 40 | xargs -P 4 -I{} node --max-old-space-size=256 experiments/037-quien-vive-mezclado/run.ts {} 35000 34000
node experiments/037-quien-vive-mezclado/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

| La mezclada gana a | Con migajas | p | Con banquetes | p |
|---|---|---|---|---|
| Los locales (principales) | 20 de 40 | 1 | 22 de 40 | 0,64 |
| Los visitantes (secundarias) | 34 de 40 | 8e-6 | 33 de 40 | 4e-5 |

**Control del tamaño:** la población de un mundo grande de migajas gana a los locales de migajas en 27 de 40 (p = 0,04).

## Conclusión

**Las dos predicciones principales fallan: la mezclada no pierde contra los locales en ningún sitio.** Las secundarias se cumplen: gana a los visitantes en los dos. Según lo prerregistrado, no se ve que vivir en los dos sitios tenga un coste.

**Con una reserva importante.** El control apunta a que un mundo el doble de grande da mejores organismos. La mezclada juega con esa ventaja y los locales no, así que un coste podría estar tapado. El 038 lo compara con especialistas de mundos igual de grandes.
