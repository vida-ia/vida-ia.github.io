# 128: ¿Ganaría un programa resucitado del pasado?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Los parásitos saben entrar en los programas de hace 500 ticks, y no en los de hace 5.000 (127). Si resucito a unos y a otros y los pongo a competir con los de ahora, ¿ganan los que los parásitos ya han olvidado?

## Diseño

300 mundos nuevos (semillas 128001 a 128300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. Después viven **20.000 ticks** con los parásitos agresivos del 112, sin el escalón en lo que cuesta vivir. Guardo los programas de tres momentos: 500 ticks antes del final, 5.000 antes, y el principio, **antes de que llegaran los parásitos**.

Cada grupo resucitado comparte un mundo lleno con los de ahora, mitad y mitad, con mutación y cuatro repeticiones. Cada duelo se hace dos veces: **con los parásitos de ahora**, los que había al final, y **sin ninguno**. Miro qué parte son los resucitados a los **1.000 ticks**. A los 500 y a los 3.000 miro también, pero no decide nada.

## Qué he visto antes de lanzar

30 mundos de ensayo (128901 a 128930), que no se usan. A los 1.000 ticks:

| Resucitados | Ganan con parásitos | Ganan sin parásitos |
|---|---|---|
| De hace 500 ticks | **3 de 30** | 16 de 30 |
| De hace 5.000 | 10 de 30 | **8 de 30** |
| De antes de los parásitos | 3 de 30 | 24 de 30 |

A los de hace 500 les va mejor sin parásitos en 24 de 30. A los de hace 5.000 les va mejor **con** ellos en 21 de 30. El tercer grupo lo añadí después de ver los otros dos.

## Criterio

**Validez:** hacen falta 240 mundos con la población y sus parásitos vivos hasta el final, y sin duelos vacíos a los 1.000 ticks. **Control positivo:** con parásitos, los de ahora ganan a los de antes de que llegaran, como en el 111, con p < 0,05.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **¿Los parásitos castigan a los recientes?** Mundos en que a los de hace 500 ticks les va peor con parásitos que sin ellos. **Predigo** que la mayoría.
2. **¿Y favorecen a los olvidados?** Mundos en que a los de hace 5.000 les va mejor con parásitos que sin ellos. **Predigo** que la mayoría.
3. **¿Han mejorado además en lo demás?** Mundos en que, sin parásitos, los de ahora ganan a los de hace 5.000. **Predigo** que la mayoría.

**Potencia:** con 240 mundos, 89 % en cada una si la proporción real es de 62 de cada 100.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | Haber sido olvidado protege, pero mientras tanto los demás han mejorado |
| Sí | Sí | No se ve | Haber sido olvidado protege, y no veo que hayan mejorado en otra cosa |
| Sí | No se ve | Cualquiera | Lo reciente es peligroso, y no veo que lo antiguo sea ventaja |
| No se ve | Cualquiera | Cualquiera | No veo aquí el paso por detrás del 127 |

**Secundarias, sin umbral:** si con parásitos les va mejor a los de hace 5.000 que a los de hace 500, y qué pasa a los 500 y a los 3.000 ticks.

## Límites conocidos

- **Mejorar puede ser solo adaptarse a este mundo sin escalón.** Los programas empezaron en uno que sí lo tiene, así que parte de la mejora puede venir de mi cambio de reglas.
- Los parásitos siguen aprendiendo durante el duelo: la ventaja de los olvidados puede durar poco.
- Mitad y mitad no es cómo volvería un programa raro. A uno solo podría irle mejor, porque los parásitos aprenden de los comunes.
- Solo parásitos agresivos.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 128001 128300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/128-resucitados/run.ts
node experiments/128-resucitados/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 291 mundos; pedía 240. **Control positivo:** con parásitos, los de ahora ganan a los de antes de que llegaran en 232 de 291, p = 2e-25.

1. **¿Los parásitos castigan a los recientes? Sí.** A los de hace 500 ticks les va peor con parásitos que sin ellos en 178 de 291 mundos, p = 0,0002. Predicción cumplida, pero más justa que en el ensayo: 61 de cada 100, no 80.
2. **¿Y favorecen a los olvidados? Sí.** A los de hace 5.000 les va mejor con parásitos que sin ellos en 208 de 288, p = 3e-14. Predicción cumplida.
3. **¿Han mejorado además en lo demás? Sí.** Sin parásitos, los de ahora ganan a los de hace 5.000 en 211 de 291, p = 9e-15. Predicción cumplida.

| Resucitados, a los 1.000 ticks | Ganan con parásitos | Ganan sin parásitos |
|---|---|---|
| De hace 500 ticks | **92 de 291** | 133 de 291 |
| De hace 5.000 | 137 de 291 | **80 de 291** |
| De antes de los parásitos | **59 de 291** | **210 de 291** |

## Conclusión

**Que los parásitos te hayan olvidado ayuda, pero no basta para ganar.** Los de hace 5.000 ticks quedan casi empatados con los de ahora, y es gracias a los parásitos: sin ellos pierden.

**Mientras huían, también mejoraban.** Sin ningún parásito, los de ahora ganan a los de hace 5.000. La Reina Roja corre para quedarse en el mismo sitio, pero aquí no todo es correr en vano.

**Y se especializan.** Los de antes de los parásitos ganan en un mundo sano y se hunden en uno infectado, como en el 111.

**Lo que no prueba:**

- En qué mejoraron. Puede ser en parte que se adapten a vivir sin el escalón de coste, que quité al llegar los parásitos.
- Qué pasaría si el resucitado fuera uno entre muchos, y no la mitad.
