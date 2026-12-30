# 117: ¿Le sirve el disfraz a quien ya se mezcla?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos, los programas de un solo padre se alargan y los que se mezclan casi nada (116). ¿Es porque a estos no les hace falta, o porque mezclarse lo impide? Si les pongo yo el relleno y no les compensa, es que no les hace falta.

## Diseño

300 mundos nuevos (semillas 117001 a 117300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. A esos mismos programas les pongo, como en el 114, 12 instrucciones que nunca se ejecutan, distintas en cada uno. Luego los enfrento a los mismos programas **sin relleno**, a partes iguales en un mundo lleno durante 3.000 ticks, de dos maneras:

- **Con un solo padre.**
- **Mezclándose** en todos los nacimientos, cada grupo solo entre los suyos.

Cada duelo se juega cuatro veces, cambiando los sitios. Con parásitos hay mutación, y los primeros conocen a los dos grupos por igual. En un mundo sano no hay mutación.

## Qué he visto antes de lanzar

10 mundos de prueba y 30 de ensayo (117901 a 117930), que no se usan. En el ensayo:

| Relleno distinto contra ninguno | Gana el relleno | Pierde |
|---|---|---|
| Con parásitos, un solo padre | 14 | 16 |
| Con parásitos, mezclándose | **5** | 25 |
| En un mundo sano, mezclándose | 0 | 29 |
| Lo mismo, con la longitud gratis | 17 | 13 |

Al relleno le va mejor con un solo padre que mezclándose en 19 mundos y peor en 4. En los otros 7 da igual.

**Aviso:** con un solo padre, el 114 dio 200 de 285, y aquí salen 14 de 30. El método es el mismo; creo que es azar.

## Criterio

**Validez:** hacen falta 240 mundos con resultado en los cinco duelos que uso: el control, los dos con parásitos de la tabla y los dos sanos. **Control positivo:** la población adaptada gana a la que había antes del cambio de comida, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Compensa el relleno a quien se mezcla?** Mundos en que, mezclándose y con parásitos, el relleno gana a no llevar ninguno. **Predigo** que son menos de la mitad.
2. **¿Le va mejor con un solo padre?** Mundos en que el relleno saca mejor parte con un solo padre que mezclándose, siempre con parásitos. **Predigo** que la mayoría.

**Potencia:** 96 % con 270 mundos decididos si la proporción real es de 62 de cada 100, y 89 % con 220, que es lo que espero en la segunda.

| 1 | 2 | Lectura |
|---|---|---|
| Pierde | Sí | A quien se mezcla no le hace falta el disfraz: solo le pesa |
| No se ve | Sí | Le sirve menos, y no puedo decir si le compensa |
| Gana | Cualquiera | Le compensaría, así que si no se alargan es que mezclarse lo impide |
| Pierde | No se ve | No le compensa, pero no puedo decir que sea por mezclarse |

**Secundarias, sin umbral:** los demás duelos, y relleno distinto contra relleno igual para todos, con un solo padre y mezclándose. El duelo sano con la longitud gratis dice si mezclarse estropea a los programas con relleno.

## Límites conocidos

- **No descarta que mezclarse también impida alargarse.** Las dos cosas pueden ser ciertas.
- El relleno lo pongo yo, siempre de 12 instrucciones y al final del programa. Uno más corto cuesta menos y quizá compense.
- Se mezclan en todos los nacimientos.
- Parásitos muy agresivos, con una configuración que elegí entre 12.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 117001 117300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/117-le-sirve-el-disfraz/run.ts
node experiments/117-le-sirve-el-disfraz/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-30 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 296 mundos; pedía 240. **Control positivo:** la población adaptada gana a la de antes del cambio en 290 de 296, p = 1e-77.

1. **¿Compensa el relleno a quien se mezcla? No.** Con parásitos, gana a no llevar ninguno en 75 de 295 mundos, p = 1e-17. Predicción cumplida.
2. **¿Le va mejor con un solo padre? Sí.** Saca mejor parte en 217 mundos y peor en 14, p = 6e-48. En los otros 65 da igual. Predicción cumplida.

| Relleno distinto contra ninguno | Gana el relleno | Claramente mejor | Claramente peor |
|---|---|---|---|
| Con parásitos, un solo padre | **199 de 295** | 175 | 80 |
| Con parásitos, mezclándose | **75 de 295** | 46 | 192 |
| En un mundo sano, mezclándose | 0 de 295 | 0 | 291 |
| Lo mismo, con la longitud gratis | 164 de 296 | 29 | 17 |

| Relleno distinto contra relleno igual, con parásitos | Gana el distinto |
|---|---|
| Un solo padre | 249 de 286 |
| Mezclándose | 176 de 274 |

Con un solo padre sale parecido al 114 (200 de 285). El 14 de 30 del ensayo era azar.

## Conclusión

**A quien se mezcla, el disfraz no le compensa.** El mismo relleno, en los mismos programas y contra los mismos parásitos, compensa con un solo padre y pesa más de lo que protege si se mezclan. No es que mezclarse estropee a los rellenados: sin parásitos y con la longitud gratis, no veo que pierdan.

**Eso explica el 116:** si no se alargan es, al menos en parte, porque no les conviene.

**Ser distinto les sigue ayudando algo.** Mezclándose, el relleno propio gana al común en 176 de 274. Protege, pero menos de lo que cuesta.

**Lo que no prueba:** que mezclarse no impida además alargarse. Y un relleno más corto, que cuesta menos, quizá sí compense.
