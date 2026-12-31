# 148: ¿Es alargarse lo que frena la mezcla?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 147, los parásitos que evolucionan hicieron que mezclarse se impusiera en 74 de 300 mundos. En los demás los programas eran más largos, y sospeché que esa era la razón: alargarse sería la otra defensa, y estorbaría a la mezcla. **Si es así, al impedir que se alarguen la mezcla debería imponerse en más mundos.**

## Diseño

300 mundos nuevos (semillas 148001 a 148300), como en el 147: programas de un mundo adaptado, mitad que mezcla todas sus crías y mitad que se reproduce sola, una de cada cien crías cambia de costumbre, y parásitos que empiezan dejando 3 crías. Partidas de 24.000 ticks, dos de cada tipo:

| | Los programas | Los parásitos |
|---|---|---|
| **Libres** | Pueden alargarse, como en el 147 | Evolucionan |
| **Fijos** | Cada cría mide lo mismo que su madre | Evolucionan |
| **Fijos, control** | Igual | No evolucionan |

Con los fijos las crías mutan como siempre. Si una sale más larga que su madre pierde instrucciones al azar, y si sale más corta gana instrucciones al azar, hasta igualarla.

**La medida** es la del 147: qué parte de los vivos se mezcla, de media en los últimos 8.000 ticks y en las dos partidas. La mezcla se impone en un mundo si pasa de la mitad.

## Qué he visto antes de lanzar

Un prototipo de 5 mundos (148931 a 148935) y **un ensayo de 20** (148901 a 148920), que no se usan:

| | Libres | Fijos | Fijos, control |
|---|---|---|---|
| Mundos en que la mezcla se impone | 7 de 20 | **8 de 20** | 0 de 20 |
| Parte que se mezcla (mediana) | 38 % | 35 % | 9 % |
| Instrucciones al final (mediana) | 24 | 18 | 17 |

En el prototipo se mezclaban más con los fijos en 4 de 5 mundos. **En el ensayo no: 9 de 20.** Así que predigo lo contrario de lo que sospechaba.

## Criterio

**Validez:** hacen falta 240 mundos con víctimas vivas en los últimos 8.000 ticks en los tres tipos de partida. **Control positivo:** los libres acaban más largos que los fijos en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, umbral p < 0,025 cada una:

1. **¿Cambia algo impedir que se alarguen?** Predigo que no. Cuento los mundos donde se mezclan más con los fijos que con los libres. Es una prueba de equivalencia: la proporción real estaría entre 40 y 60 de cada 100. **Si no se cumple**, una binomial bilateral con el mismo umbral dice hacia dónde cambia.
2. **¿Empujan los parásitos también así?** Con programas fijos, cuento los mundos donde la mezcla se impone con un solo tipo de parásito. **Predigo** que en la mayoría de ellos es con los que evolucionan. Binomial bilateral.

**Potencia:** con 300 mundos, 85 % en la primera si no hay ninguna diferencia, y 65 % si la proporción real es del 53 %. En la segunda, 87 % con 45 mundos decididos si tres de cada cuatro son con los que evolucionan.

| 1 | Lectura |
|---|---|
| Equivalentes | Alargarse no es lo que frena la mezcla. Mi sospecha del 147 era falsa |
| Más mezcla con los fijos | La sospecha se sostiene |
| Menos mezcla con los fijos | Poder alargarse ayuda a mezclarse |
| Ninguna de las tres | No se sabe |

Si la segunda no se cumple, lo del 147 depende de que los programas puedan cambiar de largo.

**Secundarias, sin umbral:** en cuántos mundos se impone la mezcla en cada caso, y **si donde los programas son más largos se mezclan menos también con los fijos**. En el ensayo sí: correlación de -0,79, y de -0,77 con los libres. Si se repite, lo que cuenta sería cómo son los programas al empezar, no que se alarguen después.

## Límites conocidos

- Con los fijos, un cambio de longitud se convierte en dos cambios, así que sus crías mutan un poco más.
- La longitud con la que empieza cada mundo no la elijo yo. Lo que vaya unido a ella puede deberse a otra cosa.
- Los programas fijos todavía pueden cambiar de largo en conjunto, si ganan los descendientes de los más largos o de los más cortos.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 148001 148300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/148-sin-alargarse/run.ts
node experiments/148-sin-alargarse/analyze.ts
```

## Resultados

Ejecutado la noche del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 240. **Control positivo:** los libres acaban más largos que los fijos en 289 de 300, 27 instrucciones contra 19 en la mediana.

1. **¿Cambia algo impedir que se alarguen? No se sabe.** Se mezclan más con los fijos en 167 de 300 mundos, un 56 %. No llega a mostrar que sean equivalentes (p = 0,071) ni que sean distintos (p = 0,057). **Mi predicción no se cumple.**
2. **¿Empujan los parásitos también así? Sí.** Con programas fijos la mezcla se impone en 93 mundos con parásitos que evolucionan y en 5 con los que no. De los 90 donde se impone con uno solo, en 89 es con los que evolucionan, p = 2e-25. Predicción cumplida.

**Secundarias, sin umbral:**

- **La mezcla se impone en 93 mundos con los fijos y en 84 con los libres.** Entre los 81 que cambian, 45 lo hacen a favor de los fijos, p = 0,37.
- **Donde los programas son más largos se mezclan menos, también con los fijos:** correlación de -0,61, y de -0,72 con los libres.

**Mirado después de ver los datos:** con programas fijos, según lo que medían de media a los 2.000 ticks:

| Instrucciones | Mundos | Se impone la mezcla |
|---|---|---|
| Menos de 14 | 26 | 20 |
| De 14 a 17 | 53 | 28 |
| De 17 a 20 | 103 | 39 |
| De 20 a 25 | 72 | **5** |
| 25 o más | 46 | **1** |

## Conclusión

**No sé si alargarse frena la mezcla.** Si lo hace, es poco: impedirlo pasa de 84 mundos a 93. En la mayoría sigue ganando un solo padre aunque los programas no puedan crecer, así que alargarse no es la razón principal de que la mezcla no se imponga.

**Lo que sí se repite es que los parásitos que evolucionan empujan a mezclarse,** esta vez con otra regla para las crías: 93 mundos contra 5.

**Y hay una pista mejor.** Lo que separa unos mundos de otros parece decidido casi desde el principio: con programas de menos de 20 instrucciones la mezcla se impone en 87 de 182 mundos, y con más, en 6 de 118.

**Lo que no prueba:** que la longitud del principio sea la causa. No la elegí yo, y puede ir unida a otra cosa.
