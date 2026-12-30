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
