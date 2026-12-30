# 099: ¿Basta con mezclarse poco?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mezclar todas las crías estropea algunas poblaciones ya adaptadas, y casi siempre pierden lo bueno que tenían (095 a 098). ¿Pasa también mezclando solo una de cada diez? Y si no pasa, ¿da eso alguna ventaja sobre tener un solo padre?

## Antecedentes

- El 064: tras un cambio de comida, mezclar una de cada diez empataba con un solo padre, 79 de 146.
- El 091: mezclando una de cada diez casi no se deshacen las mejoras raras.
- Aquí la población ya está adaptada, y cuento cuántas acaban peor de lo que eran.
- No he buscado trabajos nuevos.

## Diseño

240 mundos nuevos (semillas 99001 a 99240), con la vida del 095: 25.000 ticks con un solo padre y migajas, 40.000 con banquetes, y ahí está **el punto de partida**. Desde ahí, tres futuros de 40.000 ticks con mutación:

- **Nunca:** un solo padre.
- **Poco:** una cría de cada diez se mezcla con un vivo al azar.
- **Siempre:** se mezclan todas.

Cada futuro se enfrenta al punto de partida en los duelos del 095, a solas. El de «poco» se enfrenta además a los otros dos. Quien se extingue pierde con cero.

**Empeora claramente:** deja como mucho uno de cada cuatro descendientes contra el punto de partida.

## Qué he visto antes de lanzar

Cuarenta mundos de ensayo (99901 a 99940), que no se usan:

| | Nunca | Poco | Siempre |
|---|---|---|---|
| Empeoran claramente | 1 | 2 | 10 |
| Mejoran claramente | 22 | 23 | 7 |
| Programas distintos por cada cien vivos | 22 | 32 | 95 |

Mezclándose poco se gana a no mezclarse nunca en 20 de 40.

## Criterio

**Validez:** hacen falta 200 mundos con todos los duelos terminados. **Control positivo:** el punto de partida gana a la población de antes del cambio de comida en al menos 7 de cada 10.

Dos pruebas principales, umbral p < 0,025 cada una:

1. **¿Estropea menos?** Entre los mundos en que solo uno de los dos, «poco» o «siempre», empeora claramente, cuál es. **Predigo** que casi siempre «siempre» (binomial bilateral).
2. **¿Da ventaja?** Mundos en que «poco» gana a «nunca». **Predigo** que no hay diferencia grande: prueba de equivalencia, margen de 0,15.

**Potencia:** la primera, con 50 mundos en que solo empeora uno y tres de cada cuatro del mismo lado, 90 %. La segunda, con 240 mundos, 99 % si no hay ninguna diferencia y 92 % si la real es de 54 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sin diferencia grande | Mezclarse poco evita el daño, pero no veo una ventaja que importe |
| Sí | Gana «poco» | Mezclarse poco sale a cuenta: sería la primera ventaja que encuentro |
| Sí | Gana «nunca» | El daño baja, pero sigue sin compensar |
| No se ve | Cualquiera | No puedo decir que mezclarse menos proteja |

Para la 2, si la equivalencia no sale, miro la binomial. Si tampoco sale, quedará sin decidir. Si salen las dos, hay una diferencia y no es grande, y así se contará.

**Secundarias, sin umbral:** empeoramientos, mejoras claras y victorias de cada futuro, «poco» contra «siempre», extinciones, estériles y programas distintos por cada cien vivos.

## Límites conocidos

- Una sola dosis, una de cada diez, y un solo plazo.
- El duelo es a solas. El 096 mostró que eso perjudica algo a quien se mezcla.

## Ejecución

Los 200 últimos mundos se calculan en GitHub Actions, con la tarea `.github/workflows/worlds.yml`, y los 40 primeros en el equipo de siempre.

```sh
seq 99001 99240 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/099-mezclarse-poco/run.ts
node experiments/099-mezclarse-poco/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-30, 200 mundos en GitHub Actions y 40 en el equipo de siempre. Los 40 se pararon a los dos minutos por falta de memoria y se volvieron a lanzar desde el principio. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 240 mundos; pedía 200. **Control positivo:** el punto de partida gana a la población de antes del cambio en 235 de 239.

1. **¿Estropea menos? Sí, mucho menos.** Empeora claramente solo la que se mezcla siempre en 55 mundos, y solo la que se mezcla poco en 1, p = 2e-15. Predicción cumplida.
2. **¿Da ventaja? No, y además cuesta.** Mezclándose poco se gana a no mezclarse nunca en 90 de 240, p = 0,0001. La equivalencia no sale (p = 0,23). **Predicción fallada:** esperaba que no hubiera una diferencia grande.

| Contra el punto de partida, de 240 mundos | Nunca | Poco | Siempre |
|---|---|---|---|
| Gana | 210, y un empate | 194 | 136 |
| Mejora clara | 158 | 138 | 93 |
| Empeora claramente | 0 | 2 | 56 |
| Programas distintos por cada cien vivos | 22 | 34 | 94 |

Mezclarse poco gana a mezclarse siempre en 163 de 240.

## Conclusión

**Mezclarse poco evita casi todo el daño, pero sigue sin compensar.** Es la tercera fila de la tabla. Con una cría mezclada de cada diez casi ninguna población empeora, pero un solo padre compite mejor en 150 de 240 mundos.

**No encaja con el 064,** que daba un empate con la misma dosis: 79 de 146. Hay dos diferencias que podrían explicarlo, y no he probado ninguna: allí la población se adaptaba a una comida recién cambiada y aquí ya llevaba 40.000 ticks con ella. También puede ser azar en uno de los dos.

**Lo que no prueba:**

- Que ninguna dosis compense. He probado una.
- Que no compense si también el duelo es con mezcla. El 096 mostró que a solas se perjudica algo a quien se mezcla.
