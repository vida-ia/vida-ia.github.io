# 145: ¿Dónde se paran los parásitos si ser agresivo tiene un precio?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 144 los parásitos se volvían cada vez más agresivos, y ser agresivo no costaba nada. Aquí cuesta: **quien deja más crías vive menos**. ¿Se paran en un punto intermedio? ¿Es el mismo si empiezan mansos que si empiezan agresivos? ¿Y puedo calcularlo antes de verlo?

## Diseño

300 mundos nuevos (semillas 145001 a 145300), como en el 144: víctimas adaptadas durante 65.000 ticks, con un solo padre, que evolucionan junto a los parásitos. Las partidas duran el doble, 16.000 ticks, y hay dos de cada tipo. Los parásitos caen en cualquier sitio.

**El precio:** un parásito que deja `b` crías muere en cada tick con probabilidad 0,0025 × (1 + b²/25). Con 5 crías es 0,005, la de siempre. Con 12 es más del triple.

- **Mansos:** empiezan dejando 3 crías.
- **Agresivos:** empiezan dejando 12.
- **Marcas:** el control. El número empieza en 3 o en 12, se hereda y cambia igual, pero **no hace nada**: todos dejan 5 y viven lo mismo.

**La medida:** el número medio que heredan los parásitos vivos a los 16.000 ticks, de media en las dos partidas.

**El número calculado: 6,1 crías.** Si un parásito entra en una víctima con probabilidad `p` por tick y muere con probabilidad `d`, para no desaparecer necesita que b·p/(p+d) = 1, o sea p = d/(b−1). Cuando las víctimas se vuelven difíciles de encontrar, aguanta quien se conforma con la `p` más baja. Con este precio, eso ocurre en b = 1 + √26 ≈ 6,1. La cuenta supone que todo está en equilibrio, y aquí no lo está.

## Qué he visto antes de lanzar

Un prototipo con otra fórmula del precio que descarté porque quien no dejaba crías no moría nunca, otro de 9 mundos (145931 a 145939) y **un ensayo de 20** (145901 a 145920), que no se usan. Medianas del ensayo:

| Crías que heredan | 2.000 ticks | 4.000 | 8.000 | 16.000 |
|---|---|---|---|---|
| Mansos (empiezan en 3) | 4,0 | 4,8 | 5,5 | **5,8** |
| Agresivos (empiezan en 12) | 11,1 | 10,3 | 9,4 | **7,9** |
| Marca desde 3 | 3,0 | 2,9 | 3,0 | 3,0 |
| Marca desde 12 | 12,0 | 11,9 | 12,0 | 11,6 |

El 6,1 lo calculé después de ver el prototipo descartado y antes de ver los otros dos.

## Criterio

**Validez:** hacen falta 240 mundos con víctimas vivas al final en los cuatro tipos de partida. **El control son las marcas.** Como en el 144, no tengo un control positivo aparte: la medida es contar el número que lleva cada parásito, y las pruebas automáticas comprueban lo que hace.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **¿Suben los mansos?** **Predigo** que acaban por encima de su marca en la mayoría.
2. **¿Bajan los agresivos?** **Predigo** que acaban por debajo de la suya en la mayoría.
3. **¿Se paran donde dice la cuenta?** **Predigo** que la mediana de los mansos está entre 5,1 y 7,1. Hacen falta las dos cosas, cada una con su umbral: que la mayoría de los mundos acabe por encima de 5,1 y que la mayoría acabe por debajo de 7,1.

**Potencia:** con 300 mundos decididos, 96 % por comparación si la proporción real es de 62 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Van hacia un punto intermedio desde los dos lados |
| Sí | No se ve | Suben, y no veo que el precio frene a los agresivos |
| No se ve | Sí | El precio los amansa, y no veo que ser algo más agresivo compense |
| No se ve | No se ve | No veo que la selección los mueva cuando hay un precio |

La tercera se lee aparte: si sale, ese punto está cerca del calculado.

**Secundarias, sin umbral:** si los agresivos llegan también a esa franja, si a los 16.000 ticks siguen por encima de los mansos, y todo a los 2.000, 4.000 y 8.000 ticks. **Creo que los agresivos no habrán llegado del todo.**

## Límites conocidos

- La forma y el tamaño del precio los elegí yo. Con otro, el punto sería otro.
- Que el punto coincida con la cuenta no prueba que sea por la razón de la cuenta.
- Los mansos podrían seguir subiendo despacio después de los 16.000 ticks.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 145001 145300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/145-el-precio-de-ser-danino/run.ts
node experiments/145-el-precio-de-ser-danino/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 240.

1. **¿Suben los mansos? Sí.** Acaban por encima de su marca en 274 de 300 mundos, p = 2e-53. Predicción cumplida.
2. **¿Bajan los agresivos? Sí.** Acaban por debajo de la suya en 291 de 300, p = 5e-74. Predicción cumplida.
3. **¿Se paran donde dice la cuenta? Sí.** Los mansos acaban por encima de 5,1 en 230 de 300 (p = 5e-21) y por debajo de 7,1 en 274 de 300 (p = 2e-53). Su mediana es 5,85 y la cuenta decía 6,1. Predicción cumplida.

| Crías que heredan (mediana) | 2.000 ticks | 4.000 | 8.000 | 16.000 |
|---|---|---|---|---|
| Mansos (empiezan en 3) | 3,9 | 4,8 | 5,5 | **5,9** |
| Agresivos (empiezan en 12) | 11,2 | 10,3 | 9,1 | **7,4** |
| Marca desde 3 | 3,0 | 3,0 | 3,0 | 3,3 |
| Marca desde 12 | 12,0 | 12,0 | 12,0 | 12,2 |

**Secundarias, sin umbral:** como creía, los agresivos no han llegado. A los 16.000 ticks siguen por encima de los mansos en 255 de 300 mundos, y solo en 119 han bajado de 7,1. Los mansos ya casi no se mueven: de 5,5 a 5,9 en la segunda mitad.

## Conclusión

**Con un precio, los parásitos van hacia un punto intermedio desde los dos lados.** Ni mansos ni cada vez peores. Sin precio, en el 144, no paraban de subir.

**Y ese punto se podía calcular antes.** Una cuenta de una línea, que supone un equilibrio que aquí no existe, acertó por un cuarto de cría.

**Lo que no prueba:**

- Que los agresivos acaben en el mismo sitio. Van hacia allí y no los he visto llegar.
- Que la cuenta sirva con otros precios. Probé uno, y acertar una vez puede ser suerte.
