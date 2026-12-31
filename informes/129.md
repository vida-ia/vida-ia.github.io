# 129: ¿Protege ser raro?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

La Reina Roja se apoya en una idea: los parásitos aprenden de los que más abundan, así que a los raros los dejan en paz. Si es así, un programa debería ir mejor cuando es raro que cuando es común, **sin ser mejor en nada**. ¿Pasa en este mundo?

## Diseño

300 mundos nuevos (semillas 129001 a 129300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. De cada uno cojo **dos programas**: el más repetido y el más repetido de los que se diferencian de él en más de 9 instrucciones. Un parásito que conoce a uno casi nunca entra en el otro, menos de una vez de cada mil.

Lleno un mundo solo con copias de los dos: **una de cada diez es del raro, y el resto del común**. Después **cambio los papeles**, y el que era raro es el común. Como mido la media de las dos veces, da igual cuál de los dos sea mejor.

Partidas de 2.000 ticks, cuatro de cada tipo, con mutación y sin el escalón en lo que cuesta vivir: con **parásitos intermedios**, los de 3 crías por víctima del 120, y sin ninguno. Los 100 parásitos del principio salen de los programas que hay, así que casi todos conocen al común.

**La medida:** cuánto cambia la proporción entre raro y común desde el principio hasta los 1.000 ticks, en logaritmo. Positiva si el raro gana terreno. Las partidas donde no queda nadie no cuentan.

## Qué he visto antes de lanzar

**Un ensayo que no valía.** El primero fue con los parásitos agresivos de siempre. Casi todas las partidas acababan con los dos programas extinguidos, y mi cuenta tomaba 0 contra 0 como ganancia del raro. Por eso ahora los parásitos son más flojos y las partidas vacías no cuentan. Probé 3 y 5 crías en 10 mundos (129931 a 129940) y me quedé con 3.

**El bueno:** 30 mundos (129901 a 129930), que no se usan. En 1 no quedó nadie en ninguna partida de uno de los dos papeles. En los otros 29, a los 1.000 ticks:

| | Con parásitos | Sin parásitos |
|---|---|---|
| Mundos en que el raro gana terreno | **29 de 29** | **4 de 29** |
| Partidas en que el raro ya es mayoría | 224 de 230 | 9 de 232 |
| Partidas en que el común ha desaparecido | 205 de 230 | 0 de 232 |

## Criterio

**Validez:** hacen falta 240 mundos con alguna partida viva a los 1.000 ticks en cada papel. **Control positivo:** la medida nota una ventaja que ya conozco. Sin parásitos, un programa raro gana terreno entre copias suyas que cargan con 12 instrucciones de relleno, que pierden siempre en el 114 y el 122. Con p < 0,05; en el ensayo, 26 de 29.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, umbral p < 0,025 cada una:

1. **¿Gana terreno el raro con parásitos?** **Predigo** que en la mayoría de los mundos.
2. **¿Es por los parásitos?** Mundos en que gana más terreno con parásitos que sin ellos. **Predigo** que la mayoría.

**Potencia:** con 240 mundos, 93 % en cada una si la proporción real es de 62 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Ser raro protege de los parásitos |
| Sí | No se ve | El raro gana, y no puedo decir que sea por los parásitos |
| No se ve | Sí | Los parásitos ayudan al raro, y no veo que le baste |
| No se ve | No se ve | No veo que ser raro proteja |

**Secundarias, sin umbral:** qué le pasa al raro sin parásitos, en cuántas partidas acaba siendo mayoría, cuántas veces desaparece cada uno y cuántas partidas quedan vacías.

## Límites conocidos

- **Es un caso extremo.** El común son 1.080 copias idénticas, y ninguna población de mi mundo es así. En una variada, la ventaja del raro debería ser menor.
- El raro entra en un mundo donde los parásitos ya conocen al otro. Eso es lo que quiero medir, pero lo he puesto yo de golpe.
- Sin parásitos, un grupo pequeño puede desaparecer por azar, y eso baja la medida. Perder terreno ahí no quiere decir que ser raro sea malo.
- No miro si, al hacerse común, el que era raro pasa a ser la siguiente víctima.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 129001 129300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/129-ser-raro/run.ts
node experiments/129-ser-raro/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 297 mundos; pedía 240. **Control positivo:** sin parásitos, el programa raro sin relleno gana terreno entre sus copias con relleno en 282 de 297, p = 5e-65.

1. **¿Gana terreno el raro con parásitos? Sí.** En los 297 mundos, p = 8e-90. Predicción cumplida.
2. **¿Es por los parásitos? Sí.** Gana más terreno con ellos que sin ellos en 296 de 297, p = 2e-87. Predicción cumplida.

| A los 1.000 ticks | Con parásitos | Sin parásitos |
|---|---|---|
| Mundos en que el raro gana terreno | **297 de 297** | 45 de 297 |
| Partidas en que el raro ya es mayoría | **2.291 de 2.337** | 95 de 2.376 |
| Partidas en que el común ha desaparecido | **2.023 de 2.337** | 24 de 2.376 |
| Partidas en que el raro ha desaparecido | 5 de 2.337 | 400 de 2.376 |

Otras 39 partidas con parásitos acabaron vacías y no cuentan.

## Conclusión

**Ser raro protege, y mucho.** El mismo programa que se extingue cuando es común se queda con el mundo cuando es raro. No hace falta que sea mejor en nada: los papeles se cambian y el resultado es el mismo.

**Es la pieza que faltaba.** Los parásitos aprenden de los que abundan. Por eso los programas no pueden quedarse quietos (127), y por eso compensa ser distinto (126) o tener hijos distintos mezclándose.

**Lo que no prueba:**

- Que la ventaja sea así de grande en una población variada. Aquí el común son 1.080 copias idénticas, el peor caso posible para él.
- Que el raro siga a salvo al hacerse común. Lo esperable es que pase a ser la siguiente víctima, y no lo he medido.
- Que ser raro sea malo sin parásitos. Ahí un grupo pequeño desaparece a veces por azar.
