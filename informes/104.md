# 104: ¿Y si el parásito tiene que acertar a ciegas?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Los parásitos del 102 hacen trampa: algunas crías copian de golpe el programa de la víctima. Un parásito real no puede. Cambia al azar, y prosperan las crías que aciertan. ¿Sigue compensando mezclarse si evoluciona así?

## Antecedentes

- El 102, del que sale la pregunta, y el 103.
- No he buscado trabajos nuevos.

## Diseño

El del 102. 300 mundos nuevos (semillas 104001 a 104300), adaptados durante 65.000 ticks. Dos mitades empiezan con programas idénticos y comparten un mundo lleno durante 10.000 ticks, con mutación. En una, cada cría se mezcla con un vivo de su mitad; en la otra, nunca.

Cada partida se juega con tres clases de parásitos, dos veces cada una:

- **Fijos:** las crías heredan la llave tal cual.
- **A ciegas:** toda cría hereda la llave y esta muta con las mismas reglas y al mismo ritmo que los programas de sus víctimas. Nadie mira a la víctima.
- **Que copian:** los del 102. Una de cada diez crías se lleva el programa de la víctima.

Todo lo demás es igual: entran con probabilidad 0,5 elevado al número de instrucciones distintas, salen 20 de cada víctima y mueren con probabilidad 0,005 por tick. Cada 20 ticks llega uno de fuera. En los dos primeros casos trae una llave del principio; en el tercero, la de alguien vivo.

**Nuevo:** los parásitos admiten una llave que muta, con su test.

## Qué he visto antes de lanzar

30 mundos de ensayo (104901 a 104930), que no se usan:

| | Gana la que se mezcla | Pierde | Muertes por parásito |
|---|---|---|---|
| Fijos | 6 | 19 | 138.565 |
| A ciegas | 4 | 20 | 179.239 |
| Que copian | 19 | 10 | 365.974 |

A quien se mezcla le va mejor con los que copian que con los ciegos en 18 mundos, y peor en ninguno. Entre los ciegos y los fijos no se ve diferencia: mejor en 5 y peor en 7. No he probado otras configuraciones para los ciegos.

## Criterio

**Validez:** hacen falta 240 mundos con resultado en los tres casos. **Control positivo:** se repite el 102. Con los que copian, la mitad que se mezcla gana en más de la mitad de los mundos, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Importa poder copiar?** Mundos en que a quien se mezcla le va mejor con los que copian que con los ciegos. **Predigo** que la mayoría.
2. **¿Compensa mezclarse con parásitos ciegos?** Mundos en que gana la que se mezcla. **Predigo** que son menos de la mitad.

**Potencia:** la primera, con 100 mundos en que haya diferencia y 70 del mismo lado, 95 %. La segunda, con 250 mundos, 93 % si la proporción real es de 38 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Copiar importa | Pierde la mezcla | La ventaja del 102 necesita parásitos que sigan de cerca a su víctima, y los ciegos no llegan |
| Copiar importa | No se ve | Los ciegos quitan parte de la desventaja, y no sé si toda |
| Cualquiera | Gana la mezcla | También compensa con parásitos que evolucionan a ciegas |
| No se ve | Pierde la mezcla o no se ve | No puedo decir que copiar importe |

**Secundarias, sin umbral:** los ciegos contra los fijos, con su prueba de equivalencia de margen 0,15; quién gana en cada caso, partidas vacías y muertes.

## Límites conocidos

- Los mismos del 102: parásitos muy agresivos, con una configuración que elegí para los que copian. A los ciegos quizá les convenga otra.
- Los ciegos mutan al ritmo de sus víctimas. Los parásitos reales suelen ir más deprisa. Si pierden, puede ser solo por eso.
- Los que copian matan más, así que copiar y matar más van juntos.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 104001 104300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/104-acertar-a-ciegas/run.ts
node experiments/104-acertar-a-ciegas/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-30 en GitHub Actions, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Cuentan 299 mundos; pedía 240. **Control positivo:** se repite el 102. Con los que copian, la mitad que se mezcla gana en 170 de 261, p = 1e-6.

1. **¿Importa poder copiar? Sí.** A quien se mezcla le va mejor con los que copian que con los ciegos en 197 de 209 mundos, p = 3e-44. Predicción cumplida.
2. **¿Compensa mezclarse con parásitos ciegos? No.** La mitad que se mezcla gana en 29 de 246 mundos, p = 9e-37. Predicción cumplida.

| | Fijos | A ciegas | Que copian |
|---|---|---|---|
| Gana la que se mezcla | 39 de 257 | 29 de 246 | 170 de 261 |
| Partidas vacías, de 600 | 4 | 7 | 8 |
| Muertes por parásito | 1.581.465 | 1.634.166 | 4.259.589 |

**Secundaria:** los ciegos y los fijos dan lo mismo. En los 96 mundos en que hay diferencia, a quien se mezcla le va mejor con los ciegos en 48. La prueba de equivalencia sale, p = 0,002, con un margen de 0,15.

**Corrección:** la potencia de la primera prueba era del 97 %, no del 95 % que puse arriba.

## Conclusión

**Rebaja el 102.** Tener dos padres compensa cuando los parásitos siguen de cerca a sus víctimas. Los míos solo lo consiguen copiando su programa. Si mutan a ciegas, para quien se mezcla son como parásitos que no cambian nunca.

**Lo que no prueba:**

- Que un parásito ciego no pueda lograrlo nunca. En una exploración aparte de 20 mundos, sin prerregistro, mutar 3 y 10 veces más deprisa tampoco ayudó. No he probado con más tiempo, poblaciones más grandes o llaves más sencillas.
- Por qué fallan. Sospecho que hay demasiados cambios posibles: cada letra tiene 256 valores y casi nunca sale el de la víctima.
- Cuánto hay que copiar. He probado el programa entero o nada.

**Siguiente paso posible:** parásitos que copien solo una instrucción cada vez.
