# 101: ¿Basta con mutar más?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con una enfermedad que persigue lo común, mezclarse compensa: casi nadie lleva el mismo programa (100). Pero mutar más también da programas distintos, sin necesidad de un segundo padre. ¿Protege igual?

## Antecedentes

- El 100, del que sale la pregunta.
- El 097: al mezclarse, la mutación trae a la vez más mejoras y más desastres.
- No he buscado trabajos nuevos.

## Diseño

El del 100, siempre con la enfermedad que apunta a lo común. 300 mundos nuevos (semillas 101001 a 101300), adaptados durante 65.000 ticks. Dos mitades empiezan con programas idénticos y comparten un mundo lleno durante 10.000 ticks:

- **La que se mezcla:** cada cría se mezcla con un vivo al azar de su mitad, con la mutación de siempre.
- **La de un solo padre:** no se mezcla. Muta **la mitad, lo normal o el doble**, según la partida.

Cambian a la vez las cuatro clases de mutación: bytes cambiados, instrucciones añadidas, perdidas y duplicadas. Cada partida se juega dos veces y una en la que mueren todos no cuenta.

**Nuevo en el simulador:** `oddRates`, apagado por defecto y con test.

## Qué he visto antes de lanzar

Los mismos 30 mundos de ensayo (101901 a 101930), que no se usan, con seis dosis:

| Mutación del solo padre | Gana la que se mezcla | Gana la de un solo padre | Le va mejor que con la normal | Le va peor |
|---|---|---|---|---|
| La mitad | 20 | 8 | 7 | 4 |
| Normal | 21 | 6 | | |
| 1,5 veces | 24 | 3 | 1 | 7 |
| El doble | 24 | 2 | 1 | 8 |
| El triple | 26 | 1 | 0 | 10 |
| 10 veces | 28 | 0 | 0 | 11 |

El resto son empates o mundos vacíos. Yo esperaba que mutar más protegiera algo.

## Criterio

**Validez:** hacen falta 240 mundos con resultado en las tres dosis. **Control positivo:** con la mutación normal se repite el 100: la mitad que se mezcla gana en más de la mitad de los mundos, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Mutar el doble ayuda a quien tiene un solo padre?** Mundos en que le va mejor que con la mutación normal. **Predigo** que son minoría: le perjudica.
2. **¿Y con la dosis que mejor le fue en el ensayo?** Mutando la mitad, mundos en que gana la que se mezcla. **Predigo** que son la mayoría.

**Potencia:** la primera, con 60 mundos en que haya diferencia y tres de cada cuatro del mismo lado, 95 %. La segunda, con 270 mundos, 96 % si la proporción real es de 62 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Perjudica | Gana la mezcla | Mutar más no sustituye a mezclarse, y la ventaja no depende de una mutación mal elegida |
| Ayuda | Cualquiera | Mutar más protege al menos algo |
| Perjudica | No se ve, o pierde la mezcla | Parte de la ventaja del 100 era que el rival mutaba de más |
| No se ve | Cualquiera | No puedo decir qué hace mutar el doble |

**Secundarias, sin umbral:** quién gana con cada dosis, si mutar la mitad va mejor que lo normal, partidas vacías y programas distintos por cada vivo a los 2.000 ticks.

## Límites conocidos

- Los que se mezclan llevan siempre la mutación normal, que quizá no sea la mejor para ellos.
- La enfermedad es la misma que inventé en el 100, con sus mismos límites.
- Explica si mutar sustituye a mezclarse, no por qué.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 101001 101300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/101-mutar-mas/run.ts
node experiments/101-mutar-mas/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-30 en GitHub Actions, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Cuentan 272 mundos; pedía 240. **Control positivo:** se repite el 100. Con la mutación normal, la mitad que se mezcla gana en 166 de 251, p = 4e-7.

1. **¿Mutar el doble ayuda a quien tiene un solo padre? No, le perjudica.** Le va mejor que con la mutación normal en 9 de 102 mundos, p = 1e-18. Predicción cumplida.
2. **¿Y mutando la mitad? También gana la mezcla,** en 154 de 254 mundos, p = 0,0008. Predicción cumplida.

| Mutación del solo padre | La mitad | Normal | El doble |
|---|---|---|---|
| Gana la que se mezcla | 154 de 254 | 166 de 251 | 213 de 246 |
| Programas distintos por cada cien vivos sin mezcla, a los 2.000 ticks | 20 | 30 | 46 |

**Secundaria:** a quien tiene un solo padre le va mejor mutando la mitad que lo normal en 61 de 95 mundos.

## Conclusión

**Mutar más no sustituye a mezclarse.** Da más programas distintos, pero cada cría nueva es un cambio al azar, y el precio supera a la protección, al menos con el doble. Mezclarse compensa incluso contra un rival que muta la mitad, aunque por menos.

**Corrige un poco el 100:** parte de la ventaja que vi allí venía de que la mutación normal no es la mejor para el rival. La ventaja sigue, pero es menor.

**Lo que no prueba:**

- Por qué mezclar da variedad más barata que mutar. Sospecho que es porque los trozos que junta ya funcionaban en otro programa. No lo he medido.
- Que la mezcla gane a la mejor mutación posible. No he probado menos de la mitad.
- Qué pasa si los que se mezclan también cambian de mutación.

**Siguiente paso posible:** cambiar la enfermedad inventada por un parásito que evolucione y tenga que alcanzar a su víctima.
