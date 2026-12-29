# 094: ¿Sale a cuenta mezclarse en familia?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mezclarse con el más cercano, que suele ser familia, protege mejoras que la mezcla con cualquiera deshace (093). Pero allí la mejora ya estaba hecha. Cuando hay que encontrarla, con mutación y tras un cambio de comida, ¿deja de perder contra un solo padre?

## Antecedentes

- El 093, y el 088, que hizo la misma pregunta eligiendo al más parecido: no salía a cuenta y era peor que a ciegas.
- El 054: mezclarse con el de la casilla contigua empataba con un solo padre, pero esa casilla suele estar vacía y entonces no hay mezcla. Aquí siempre hay pareja.
- No he buscado trabajos nuevos.

## Diseño

El del 088, con otro tercer futuro. 200 mundos nuevos (semillas 94001 a 94200). Cada uno vive 25.000 ticks con un solo padre y comida en migajas. Entonces la comida pasa a banquetes y el mundo se divide en tres futuros con el mismo pasado, de 40.000 ticks con mutación:

- **Un solo padre.**
- **Con cualquiera:** cada cría se mezcla con un vivo al azar.
- **Con el más cercano:** cada cría se mezcla con el vivo que está a menos pasos, como en el 093.

Al final se enfrentan por parejas: 600 de cada uno, sin mutación ni mezcla, 3.000 ticks, cuatro partidas, la mitad con los lados cambiados. Gana quien deje más de la mitad de los descendientes.

## Qué he visto antes de lanzar

Veinte mundos de ensayo (94901 a 94920), que no se usan:

- Con el más cercano gana a un solo padre en 4 de 20.
- Con el más cercano gana a mezclarse con cualquiera en 11 de 19, más un empate.
- Con cualquiera gana a un solo padre en 7 de 19, más un empate.

Después del 093 yo esperaba que la familia ayudara también aquí. El ensayo no lo apoya, y mis predicciones ya lo tienen en cuenta.

## Criterio

**Validez:** hacen falta 170 mundos con los tres futuros vivos y todos los duelos terminados. **Control positivo:** un solo padre gana a su propio pasado, el de antes del cambio, en al menos 7 de cada 10.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Sale a cuenta?** Con el más cercano contra un solo padre. **Predigo** que sigue ganando un solo padre.
2. **¿Compite mejor que con cualquiera?** **Predigo** que no hay diferencia grande: prueba de equivalencia, margen de 0,15.

**Potencia,** con 170 mundos decididos: 95 % para ver una ventaja de 65 de cada 100, y 95 % para la equivalencia si no hay ninguna diferencia. Si la real es de 54 de cada 100, la equivalencia baja al 81 %.

| 1 | 2 | Lectura |
|---|---|---|
| Gana un padre | Sin diferencia grande | Proteger mejoras hechas, ni eligiendo ni en familia, arregla el negocio: el coste principal es otro |
| Gana un padre | Gana el más cercano | Deshacer mejoras era parte del coste, no todo |
| Sin diferencia grande, o gana el más cercano | Cualquiera | Deshacer mejoras era el coste |
| Otra cosa | | Se cuenta tal cual |

Para la 2, si la equivalencia no sale, miro la binomial. Si tampoco sale, quedará sin decidir.

**Secundarias, sin umbral:** con cualquiera contra un solo padre, estériles, nacimientos, vivos y longitud.

## Límites conocidos

- Un solo cambio de comida y una sola duración.
- El duelo es sin mezcla. Mide programas, no la costumbre de mezclarse.

## Ejecución

```sh
seq 94001 94200 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/094-familia-y-cambio/run.ts
node experiments/094-familia-y-cambio/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 200 mundos; pedía 170. **Control positivo:** un solo padre gana a su propio pasado en 196 de 200.

1. **¿Sale a cuenta? No.** Con el más cercano se gana a un solo padre en 56 de 200 mundos, p = 4e-10. Predicción cumplida.
2. **¿Compite mejor que con cualquiera? No hay diferencia grande.** El más cercano gana en 113 de 200. La equivalencia, con el margen de 0,15 fijado antes, sale con p = 0,008. Predicción cumplida.

| Mediana de los 200 mundos | Un solo padre | Con cualquiera | Con el más cercano |
|---|---|---|---|
| Estériles | 4 % | 9,5 % | 8,5 % |
| Nacimientos, respecto a un solo padre | 1 | 0,91 | 0,95 |
| Vivos al final | 869 | 859 | 861,5 |
| Longitud del programa | 18,2 | 19,1 | 19,0 |

Con cualquiera se gana a un solo padre en 46 de 199, más un empate.

## Conclusión

**Mezclarse en familia tampoco sale a cuenta.** Protege mejoras ya hechas (093), pero cuando hay que encontrarlas sigue ganando un solo padre. Es la primera fila de la tabla: el coste principal de mezclarse es otro.

**Lo que no prueba:**

- Que la familia no ayude nada. 113 de 200 apunta a una ventaja pequeña, y la prueba solo descarta que sea grande.
- Que deshacer mejoras no cueste. El 093 usó una sola mejora grande; aquí pueden contar muchas pequeñas, que se extienden despacio y a las que la familia protege menos (092). No lo he medido.

**Siguiente paso posible:** buscar en qué momento se pierde: si mezclarse encuentra las mejoras más tarde, o si llega a un sitio peor y se queda ahí.
