# 115: ¿Se acumula relleno si el parásito no lo ve?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos, los programas se alargan (111 y 112), y un relleno puesto a mano protege (114). ¿Se alargan ellos solos por eso? Si el parásito no viera el relleno, acumularlo no serviría de disfraz.

## Diseño

300 mundos nuevos (semillas 115001 a 115300), adaptados durante 65.000 ticks, siempre con un solo padre. Desde ahí, la misma población sigue **tres futuros** de 20.000 ticks, con mutación:

- **Sin parásitos.**
- **Parásitos que lo ven todo:** los del 112, que alinean los programas enteros y cuentan las diferencias.
- **Parásitos que no ven el relleno:** iguales, pero antes de comparar quitan las instrucciones que **no pueden ejecutarse nunca**.

Para saber cuáles son, `core.ts` sigue el programa desde la primera instrucción y, en cada condición, toma los dos caminos. Lo que no se alcanza por ninguno es relleno. `test/core.test.ts` comprueba con 500 programas al azar que nada de eso se ejecuta.

Al final cuento, en cada población, cuántas instrucciones tienen los programas, cuántas podrían ejecutarse y cuántas no.

## Qué he visto antes de lanzar

8 mundos de prueba y 30 de ensayo (115901 a 115930), que no se usan. En el ensayo:

| Mediana, por programa | Al separarse | Sin parásitos | Lo ven todo | No ven el relleno |
|---|---|---|---|---|
| Instrucciones | 19,0 | 18,4 | 30,7 | 30,1 |
| Podrían ejecutarse | 16,7 | 16,7 | 22,8 | **27,2** |
| No pueden ejecutarse nunca | 1,7 | 1,1 | 7,0 | **2,5** |

Con los que no ven el relleno, hay menos relleno que con los que lo ven todo en 23 de 30 mundos, los programas son más largos que sin parásitos en 30 de 30, y tienen más instrucciones que podrían ejecutarse en 24 de 30.

## Criterio

**Validez:** hacen falta 240 mundos con las cuatro poblaciones vivas. **Control positivo:** la medida tiene que ver el relleno donde ya sé que lo hay. Con parásitos que lo ven todo hay más que sin parásitos, con p < 0,05.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **¿Se acumula menos relleno si no se ve?** Mundos en que hay más instrucciones imposibles de ejecutar con los parásitos que no ven el relleno que con los que lo ven todo. **Predigo** que son menos de la mitad.
2. **¿Se alargan de todos modos?** Mundos en que los programas son más largos con los parásitos que no ven el relleno que sin parásitos. **Predigo** que la mayoría.
3. **¿Crece lo que sí se ve?** Mundos en que hay más instrucciones que podrían ejecutarse con los que no ven el relleno que con los que lo ven todo. **Predigo** que la mayoría.

**Potencia:** con 270 mundos decididos, 93 % si la proporción real es de 62 de cada 100.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Menos | Sí | Sí | El relleno se acumulaba porque disfrazaba. Si no se ve, los programas crecen donde el parásito mira |
| Menos | No se ve | Cualquiera | El relleno era casi toda la historia: sin él no veo que se alarguen |
| No se ve | Cualquiera | Cualquiera | No puedo decir que el relleno se acumule por disfrazar |

**Secundarias, sin umbral:** las demás comparaciones entre poblaciones, muertes, vivos y programas distintos. También cuántas instrucciones se ejecutan de verdad en 3.000 pasos con situaciones al azar.

## Límites conocidos

- **La 1 y la 3 no son independientes.** Si la longitud es parecida, menos relleno es más de lo otro. Juntas dicen en qué se reparte, no son dos confirmaciones.
- **"Podría ejecutarse" no es "sirve para algo".** Una condición que nunca se cumple, o un registro que nadie lee, cuentan como alcanzables.
- Al quitar el relleno, el salto que lo esquiva sigue ahí. Si el relleno cambia de tamaño, ese salto cambia, y eso el parásito sí lo ve.
- La longitud se paga más desde la instrucción 33, y puede ser lo que frena a las dos poblaciones en unas 30.
- Parásitos muy agresivos, con una configuración que elegí entre 12.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 115001 115300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/115-donde-no-miran/run.ts
node experiments/115-donde-no-miran/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-30 en GitHub Actions. La espera desde el ordenador local se cortó una vez y se retomó sobre la misma tanda; los mundos no se vieron afectados. Datos en `results.json`.

**Validez:** se cumple. Cuentan 297 mundos; pedía 240. **Control positivo:** con parásitos que lo ven todo hay más relleno que sin parásitos en 269 de 297, p = 1e-50.

1. **¿Se acumula menos relleno si no se ve? Sí.** Solo hay más que con los que lo ven todo en 51 de 297 mundos, p = 9e-32. Predicción cumplida.
2. **¿Se alargan de todos modos? Sí.** Son más largos que sin parásitos en 290 de 297, p = 3e-76. Predicción cumplida.
3. **¿Crece lo que sí se ve? Sí.** Hay más instrucciones que podrían ejecutarse en 230 de 297, p = 4e-22. Predicción cumplida.

| Mediana, por programa | Al separarse | Sin parásitos | Lo ven todo | No ven el relleno |
|---|---|---|---|---|
| Instrucciones | 18,3 | 18,1 | 30,3 | 30,3 |
| Podrían ejecutarse | 17,1 | 17,1 | 23,5 | **27,7** |
| No pueden ejecutarse nunca | 1,0 | 1,0 | 6,6 | **2,0** |
| Se ejecutan en 3.000 pasos al azar | 16,7 | 16,7 | 20,8 | 23,0 |

Las dos poblaciones con parásitos crecen igual de largas: una supera a la otra en 148 mundos, y al revés en 149.

## Conclusión

**Los programas crecen donde el parásito mira.** Si ve el programa entero, buena parte de lo que añaden es relleno que no puede ejecutarse. Si no ve el relleno, crecen lo mismo, pero casi todo con instrucciones que podrían ejecutarse.

**Entonces el relleno se acumulaba porque disfrazaba.** Lo único que cambia entre las dos poblaciones es si el parásito lo ve. El 114 mostró que un relleno puesto a mano protege, y esto apunta a que los programas llegan solos a lo mismo.

**Lo que no prueba:**

- Que lo que crece ahora sirva para algo. Que pueda ejecutarse no quiere decir que sea útil.
- Que todo el relleno sea disfraz. Con parásitos que no lo ven sigue habiendo algo más que sin parásitos, en 208 de 297 mundos.

**Siguiente paso:** mezclarse también hace distintos a los hijos. ¿Se alargan los programas si ya se mezclan?
