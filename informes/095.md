# 095: ¿Mezclarse estropea lo ya logrado, o solo lo frena?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Tras un cambio de comida, mezclarse pierde contra un solo padre, y proteger mejoras hechas no lo arregla (088, 094). ¿Qué falla? Si una población ya está adaptada y empieza a mezclarse, ¿empeora, se queda igual o sigue mejorando más despacio?

## Antecedentes

- El 063: mezclándose se tarda más en adaptarse.
- El 086 y el 092: la mezcla deshace mejoras raras, sobre todo las que se extienden despacio.
- Hasta ahora he comparado casi siempre la mezcla con un solo padre. Aquí cada población se compara, sobre todo, con lo que ella misma era.
- No he buscado trabajos nuevos.

## Diseño

200 mundos nuevos (semillas 95001 a 95200). Cada uno vive 25.000 ticks con un solo padre y comida en migajas, y 40.000 más con banquetes. Esa población ya adaptada es **el punto de partida**. Desde ahí hay dos futuros de otros 40.000 ticks, con mutación y la misma comida:

- **Un solo padre:** todo sigue igual.
- **Mezcla:** cada cría se mezcla con un vivo al azar.

Los duelos son los del 094: 600 de cada uno, sin mutación ni mezcla, 3.000 ticks, cuatro partidas, la mitad con los lados cambiados. Cada futuro se enfrenta al punto de partida. Si un futuro se extingue, cuenta como que pierde con cero.

**Mejora clara:** el futuro deja al menos tres de cada cuatro descendientes contra el punto de partida.

## Qué he visto antes de lanzar

Veinte mundos de ensayo (95901 a 95920), que no se usan:

- Mezclándose, la población gana a su punto de partida en 10 de 20. Una de las que pierden se extinguió.
- Con un solo padre gana en 19 de 20.
- Hay mejora clara en 16 mundos con un solo padre y en 9 mezclándose: solo con un padre en 8, solo mezclándose en 1.
- A los 5.000 ticks, la que se mezcla gana en 7 de 19.

## Criterio

**Validez:** hacen falta 170 mundos con las dos comparaciones terminadas. **Control positivo:** el punto de partida gana a la población de antes del cambio de comida en al menos 7 de cada 10.

Dos pruebas principales, umbral p < 0,025 cada una:

1. **¿Mejora o empeora quien se mezcla?** Mundos en que gana a su punto de partida. **Predigo** que ni una cosa ni la otra: prueba de equivalencia, margen de 0,15.
2. **¿Mejora menos que con un solo padre?** Entre los mundos en que solo uno de los dos futuros mejora claramente, cuál es. **Predigo** que casi siempre un solo padre (binomial bilateral).

**Potencia,** con 200 mundos: 98 % para la equivalencia si no hay ninguna diferencia, 89 % si la real es de 54 de cada 100. Para ver una diferencia de 65 de cada 100, 98 %. La segunda prueba, con 40 mundos en que solo mejora uno y tres de cada cuatro del mismo lado, 82 %.

| 1 | Lectura |
|---|---|
| Sin diferencia grande | Mezclarse estanca: en unos mundos mejora y en otros empeora, y no hay avance de conjunto |
| Pierde contra su punto de partida | Mezclarse estropea lo logrado |
| Gana a su punto de partida | Mezclarse solo frena |

Para la 1, si la equivalencia no sale, miro la binomial. Si tampoco sale, quedará sin decidir. Si salen las dos, hay una diferencia y no es grande, y así se contará.

**Secundarias, sin umbral:** un solo padre contra el punto de partida, los dos futuros entre sí, los duelos a los 5.000 ticks, empeoramientos claros, extinciones, estériles, longitud y nacimientos. También el duelo de la mezcla quitando a los estériles de los dos bandos, para ver cuánto del coste son ellos.

## Límites conocidos

- La población viene de un solo padre y empieza a mezclarse de golpe. Una que siempre se hubiera mezclado podría responder distinto.
- Ganar en más de la mitad de los mundos no dice cuánto se mejora en cada uno.
- El duelo es sin mezcla. Mide programas, no la costumbre de mezclarse.

## Ejecución

```sh
seq 95001 95200 | xargs -P 3 -L 1 node --max-old-space-size=256 experiments/095-deshacer-lo-hecho/run.ts
node experiments/095-deshacer-lo-hecho/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 200 mundos; pedía 170. No se extinguió ninguno. **Control positivo:** el punto de partida gana a la población de antes del cambio en 193 de 200.

1. **¿Mejora o empeora quien se mezcla? Mejora más veces de las que empeora.** Gana a su punto de partida en 123 de 200 mundos, p = 0,001. La equivalencia no sale (p = 0,17). **Predicción fallada:** esperaba más o menos la mitad.
2. **¿Mejora menos que con un solo padre? Sí.** Solo un padre mejora claramente en 64 mundos, y solo la mezcla en 14, p = 9e-9. Predicción cumplida.

| Contra el punto de partida, de 200 mundos | Un solo padre | Mezcla |
|---|---|---|
| Gana | 175 | 123 |
| Mejora clara (al menos 0,75 de los descendientes) | 133 | 83 |
| Empeora claramente (0,25 o menos) | 0 | 37 |
| Gana a los 5.000 ticks | 130 | 89 |

**Los estériles no lo explican.** Son el 3,5 % al partir, el 4 % con un solo padre y el 8 % con mezcla. Pero quitándolos de los dos bandos, la mezcla gana en 125 mundos en vez de 123.

Entre los dos futuros, la mezcla gana en 57 de 200.

## Conclusión

**Mezclarse frena, y en algunos mundos además estropea.** La lectura de la tabla es "solo frena", porque en conjunto se avanza. Pero el "solo" sobra: en 37 mundos la población que se mezcla acaba claramente peor de lo que era, y con un solo padre eso no pasa en ninguno. Que hubiera tantos no lo había previsto, y el recuento era una secundaria sin umbral.

**Lo que no prueba:**

- Por qué empeoran esos 37. Puede que la mezcla rompa programas buenos más deprisa de lo que la selección los repone, o que la población se adapte a otra cosa: a aguantar la mezcla, aunque así compita peor. El duelo es sin mezcla y no distingue una de otra.
- Qué pasaría con una población que se hubiera mezclado siempre.

**Siguiente paso posible:** repetir el duelo de los que empeoran con la mezcla encendida. Si ahí ganan a lo que eran, no se estropearon: cambiaron de oficio.
