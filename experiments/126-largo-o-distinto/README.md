# 126: ¿Qué hace que deje de compensar, ser largo o ser distinto?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Tras convivir con parásitos, alargarse más ya no compensa (125). En ese tiempo los programas se vuelven dos cosas a la vez: más largos y más distintos entre sí. ¿Cuál de las dos quita las ganas de seguir?

## Diseño

300 mundos nuevos (semillas 126001 a 126300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. Siempre la misma prueba, la del 125: un duelo de 3.000 ticks entre unos programas y los mismos con **un relleno propio más**, 12 instrucciones que nunca se ejecutan y su salto, distintas en cada programa. Parásitos agresivos, sin escalón en lo que cuesta vivir, cuatro repeticiones. Lo que cambia es cómo son los programas de partida:

- **Cortos:** tal como salen de la adaptación.
- **Largos con lo mismo:** con un primer relleno, igual en todos. Son más largos, pero no más distintos.
- **Largos y distintos:** con un primer relleno propio de cada uno. Igual de largos que los anteriores.
- **Crecidos:** los que salen de 20.000 ticks con parásitos, como en el 125.
- **Copias de uno crecido:** todos iguales al programa más repetido de los crecidos. Largos y nada distintos.

## Qué he visto antes de lanzar

30 mundos de ensayo (126901 a 126930), que no se usan. En 1 acabó vacío algún duelo. En los otros 29:

| Programas de partida | Un relleno más gana | Su parte al final, mediana |
|---|---|---|
| Cortos | **27** | 100 % |
| Largos con lo mismo | **9** | 17 % |
| Largos y distintos | **0** | 0 % |
| Crecidos | 0 | 1 % |
| Copias de uno crecido | **29** | 100 % |

## Criterio

**Validez:** hacen falta 240 mundos sin duelos vacíos. **Control positivo:** en los cortos un relleno más gana, como en el 125, con p < 0,05.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **¿Cuenta ser distinto?** Mundos en que un relleno más compensa más en los largos con lo mismo que en los largos y distintos. **Predigo** que la mayoría.
2. **¿Cuenta ser largo?** Mundos en que compensa más en los cortos que en los largos con lo mismo. **Predigo** que la mayoría.
3. **¿Vuelve a compensar si les quito lo distintos?** Mundos en que gana en las copias de uno crecido. **Predigo** que la mayoría.

**Potencia:** en la primera hay muchos empates a cero, un 20 % en el ensayo. Con 190 mundos decididos, 83 % si la proporción real es de 62 de cada 100 y 97 % si es de 65. En las otras, con 270, 93 % si es de 62.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | Cuentan las dos cosas, y sin variedad ser largo no basta |
| Sí | No se ve | Sí | Lo que cuenta es ser distinto |
| No se ve | Sí | No se ve | Lo que cuenta es ser largo |
| Otra combinación | | | Se describe, sin elegir una causa |

**Secundarias, sin umbral:** quién gana en cada caso, las copias contra los crecidos, muertes y duelos vacíos.

## Límites conocidos

- El relleno puesto a mano no es lo mismo que lo que ellos acumulan. Los crecidos también cambian por la parte que sí se ejecuta.
- **Las copias son un caso extremo:** ninguna población natural es toda igual.
- El programa más repetido puede no ser representativo de los demás.
- Solo miro si compensan 13 instrucciones de golpe.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 126001 126300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/126-largo-o-distinto/run.ts
node experiments/126-largo-o-distinto/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 291 mundos; pedía 240. **Control positivo:** en los cortos un relleno más gana en 266 de 290, p = 8e-53.

1. **¿Cuenta ser distinto? Sí.** Un relleno más compensa más en los largos con lo mismo que en los largos y distintos en 211 de 238 mundos, p = 2e-36. En los otros 53 empatan. Predicción cumplida.
2. **¿Cuenta ser largo? Sí.** Compensa más en los cortos que en los largos con lo mismo en 281 de 287, p = 6e-75. Predicción cumplida.
3. **¿Vuelve a compensar si les quito lo distintos? Sí.** En las copias de uno crecido gana en los 291 mundos, p = 5e-88. Predicción cumplida.

| Programas de partida | Un relleno más gana | Su parte al final, mediana |
|---|---|---|
| Cortos | **266 de 290** | 99 % |
| Largos con lo mismo | **77 de 291** | 16 % |
| Largos y distintos | **7 de 291** | 0 % |
| Crecidos | 16 de 291 | 2 % |
| Copias de uno crecido | **291 de 291** | 100 % |

## Conclusión

**Deja de compensar por las dos cosas.** Ser largo ya quita buena parte de la ventaja, y ser además distinto de los demás quita casi toda la que queda.

**Ser largo no basta por sí solo.** Las copias de uno crecido son largas, y ahí alargarse compensa siempre. Lo que les falta es ser distintas.

**Encaja con el 116.** Quien se mezcla con otro padre casi no se alarga, y mezclarse también hace distintos a los hijos. No es una prueba nueva de aquello, pero apunta a lo mismo.

**Lo que no prueba:**

- Cuál de las dos pesa más en un mundo natural. Las copias son un extremo que no se da solo.
- Por qué ser largo protege aunque el relleno sea igual en todos. No es que al parásito le cueste más aprenderlo: lo copia entero de una vez. Puede ser que el relleno cambie sin daño al heredarse, y así los hijos se vuelvan distintos antes. No lo he medido. (Corregido el mismo día: al principio puse aquí lo primero como posible explicación, y las reglas del parásito lo descartan.)
- Que baste con esto para que paren: también cuenta lo que cuesta ser largo (124).
