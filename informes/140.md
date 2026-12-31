# 140: ¿Mezclarse rompe menos los programas largos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Sin parásitos, aquí mezclarse siempre pierde contra tener un solo padre. Una razón posible es que mis programas son muy cortos, de unas veinte instrucciones, y un trozo ajeno casi siempre toca algo importante. ¿Rompe menos en programas mucho más largos?

## Diseño

300 mundos nuevos (semillas 140001 a 140300), sin parásitos. **Cada mundo se adapta dos veces** durante 65.000 ticks, con un solo padre:

- **Cortos:** pagando energía por cada instrucción al criar, como siempre.
- **Largos:** sin pagar por la longitud. Los programas crecen solos, hasta un máximo de 256 instrucciones.

Después hago lo mismo con las dos poblaciones, por separado. **Dos mitades idénticas** comparten mundo durante 3.000 ticks. Una mezcla todas sus crías con cualquiera del mundo, copiando un trozo en el mismo sitio, y la otra se reproduce sola. En estas partidas la longitud es gratis para todos. Cuatro partidas por población, con mutación. También lo repito mezclando una de cada diez crías.

**La medida:** qué parte de los vivos es de la mitad que se mezcla a los 1.000 ticks, de media en las partidas donde queda alguien.

## Qué he visto antes de lanzar

Un prototipo de 7 mundos (140951 a 140957) y **un ensayo de 30** (140901 a 140930), que no se usan. Mezclando siempre, a los 1.000 ticks:

| | Cortos | Largos |
|---|---|---|
| Longitud (mediana) | 18 | 198 |
| Parte de los vivos que se mezcla (mediana) | 2,6 % | **29,3 %** |
| Mundos en que mezclarse gana a no hacerlo | 0 de 30 | 6 de 30 |

- **A los largos les va mejor en 23 de 30 mundos.**
- **No parece que sea por parecerse más.** Los largos se parecen menos entre sí: dos programas al azar comparten el 11 % de las instrucciones, y dos cortos, el 35 %.
- **Mezclando una de cada diez no hay diferencia:** 14 de 30.

## Criterio

**Validez:** hacen falta 240 mundos con las dos poblaciones vivas y alguna partida con vivos en cada una. **Control positivo:** con programas cortos, mezclarse siempre pierde en la mayoría de los mundos, como ya se sabe, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿A la mezcla le va mejor con programas largos?** Comparo su parte de los vivos en las dos poblaciones de cada mundo. **Predigo** que es mayor con los largos en la mayoría.
2. **¿Pierde también con los largos?** **Predigo** que sí: no mezclarse gana en la mayoría de los mundos.

**Potencia:** con 240 mundos decididos, 93 % si la proporción real es de 62 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Pierde | Mezclarse rompe menos los programas de un mundo sin precio por longitud, y aun así no compensa |
| Sí | Gana | Con programas largos mezclarse compensa, incluso sin parásitos |
| Sí | No se ve | Rompe menos, y no sé si llega a compensar |
| No se ve | Cualquiera | No veo que la longitud ayude |
| Al revés | Cualquiera | Con programas largos rompe más |

**Secundarias, sin umbral:** la primera prueba solo en los mundos donde los largos se parecen menos entre sí; si a más longitud le va mejor a la mezcla (correlación); mezclando una de cada diez; y a los 250, 500 y 3.000 ticks.

## Límites conocidos

- **No es solo la longitud lo que cambia.** Son dos evoluciones distintas. Los largos pueden aguantar mejor por otra razón, por ejemplo por tener piezas repetidas. Este experimento no lo separa.
- Muchos programas largos chocan con el máximo de 256.
- La mezcla copia por posición. No prueba qué pasaría alineando.
- Sin parásitos. Con ellos la mezcla ya compensa con programas cortos.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 140001 140300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/140-programas-largos/run.ts
node experiments/140-programas-largos/analyze.ts
```

## Resultados

Ejecutado el mediodía del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 240. **Control positivo:** con programas cortos, mezclarse siempre pierde en 296 de 300.

1. **¿A la mezcla le va mejor con programas largos? Sí.** En 182 de 296 mundos, p = 9e-5. Hay cuatro empates. Predicción cumplida.
2. **¿Pierde también con los largos? Sí.** No mezclarse gana en 280 de 300, p = 8e-60. Predicción cumplida.

| Mezclando siempre, a los 1.000 ticks | Cortos | Largos |
|---|---|---|
| Longitud (mediana) | 18 | 187 |
| Parte de los vivos que se mezcla (mediana) | 10,6 % | **20,3 %** |
| Mundos en que mezclarse gana | 4 de 300 | 20 de 300 |

**El efecto es bastante menor que en el ensayo.** Allí a los largos les iba mejor en 23 de 30 mundos, el 77 %. Aquí, en el 61 %.

**Secundarias, sin umbral:**

- **No es por parecerse más.** Los largos comparten entre sí el 13 % de las instrucciones, y los cortos el 42 %. Contando solo los 260 mundos donde los largos se parecen menos, les va mejor en 153.
- **A más longitud, mejor le va a la mezcla,** entre las poblaciones que crecieron gratis: correlación de 0,46.
- **Mezclando una de cada diez** no se ve claro a los 1.000 ticks, 167 de 300. A los 3.000 sí, 179 de 300.

## Conclusión

**Mezclarse rompe menos los programas de un mundo donde alargarse es gratis, y aun así no compensa.** Que mis programas sean cortos explica solo una parte de por qué aquí la mezcla pierde sin parásitos.

**Lo que no prueba:**

- Que la causa sea la longitud. La correlación apunta a eso, pero las dos poblaciones evolucionaron distinto. Falta alargar los mismos programas a propósito.
- Qué pasaría con programas de miles de instrucciones. Aquí el máximo es 256.
