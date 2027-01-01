# 151: ¿Se puede saber antes dónde va a ganar la mezcla?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos que evolucionan, la mezcla se impone en uno de cada cuatro mundos. ¿Por qué en esos? No parece suerte: en el 150 jugué cada mundo dos veces y las dos partidas acababan parecidas. Algo de los programas lo decide. **Si sé qué es, puedo decirlo antes de soltar los parásitos.**

## Diseño

300 mundos nuevos (semillas 151001 a 151300). En cada uno, primero miro los programas **sin ningún parásito**:

- **Longitud:** cuántas instrucciones tienen de media.
- **Aguante:** qué parte queda de los que mezclan todas sus crías tras 1.000 ticks compartiendo mundo con los mismos programas que se reproducen solos. Media de cuatro partidas.

Después van dos partidas como las del 149 sin relleno, con parásitos que empiezan dejando 3 crías y evolucionan, durante 24.000 ticks. Usan sorteos distintos de los de la primera parte. **La medida** es la de siempre: qué parte de los vivos se mezcla en los últimos 8.000 ticks. La mezcla se impone si pasa de la mitad.

**La regla,** fijada ya. La posibilidad de que la mezcla se imponga es 1 / (1 + e^-x), con

**x = 3,4 - 0,34 × longitud + 8,4 × aguante**

Cuanto más cortos son los programas y mejor aguantan la mezcla, más probable es.

## Qué he visto antes de lanzar

**La regla sale de mundos ya publicados,** los del 149. Medí los programas de 207 (desde la semilla 149001), probé ocho rasgos y me quedé con dos. Esos mundos no cuentan aquí.

En esa primera medida usé los mismos sorteos que en las partidas, así que podían compartir suerte. **La repetí en 138 de ellos con sorteos distintos** y se mantuvo. En 137 de esos había datos completos:

| Lo que dice la regla | Mundos | Se impone la mezcla |
|---|---|---|
| Menos del 10 % | 59 | **2** |
| Del 10 al 30 % | 39 | 10 |
| Del 30 al 50 % | 15 | 8 |
| Más del 50 % | 24 | **18** |

Son los mismos mundos con los que hice la regla, así que le salen mejor de lo que le saldrán los nuevos.

## Criterio

**Validez:** hacen falta 240 mundos con las dos medidas y con víctimas vivas al final. **Control positivo:** las dos partidas de cada mundo se parecen en qué parte se mezcla, con p < 0,05.

Tres pruebas principales, umbral p < 0,0167 cada una. Las dos primeras ordenan los mundos, los juntan en grupos de 20 parecidos, calculan la correlación de Spearman dentro de cada grupo y la comparan con 9.999 repartos al azar:

1. **¿Cuenta el aguante por sí solo?** Entre mundos de longitud parecida, **predigo** que se mezclan más al final donde más aguante había.
2. **¿Cuenta la longitud por sí sola?** Entre mundos de aguante parecido, **predigo** que se mezclan más al final donde los programas son más cortos.
3. **¿Acierta la regla?** En los mundos a los que da menos de un 10 %, **predigo** que la mezcla se impone en menos del 15 %. Binomial de una cola.

**Potencia:** para las dos primeras, con 137 mundos las correlaciones fueron 0,50 y -0,49, las dos con el p más bajo posible. Para la tercera espero unos 130 mundos, y la vería el 94 % de las veces si la proporción real es del 5 %.

| Cumplen | Lectura |
|---|---|
| Las tres | Se puede saber antes, y los dos rasgos aportan algo propio |
| La 3 y una de las otras | Se puede saber antes, sobre todo por ese rasgo |
| La 1 y la 2, sin la 3 | Los rasgos influyen, pero la regla no sirve para descartar mundos |
| Otra combinación | Lo que vi en los mundos del 149 no se sostiene |

**Secundarias, sin umbral:** la tabla de arriba con mundos nuevos, comparada con lo que prometía la regla, y cuántas veces un mundo donde la mezcla se impone tenía más posibilidad que uno donde no.

## Límites conocidos

- Acertar no es explicar. No cambio ni la longitud ni el aguante, solo los miro. La longitud sí la cambié en el 149; el aguante, no.
- Dentro de cada grupo de 20 los mundos se parecen, pero no son iguales.
- La regla vale para estos parásitos y estas reglas del mundo.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 151001 151300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/151-se-puede-saber-antes/run.ts
node experiments/151-se-puede-saber-antes/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 240. **Control positivo:** las dos partidas de cada mundo se parecen, correlación de 0,56, p = 0,0001.

1. **¿Cuenta el aguante por sí solo? Sí.** Entre mundos de longitud parecida, se mezclan más al final donde había más aguante: correlación de 0,52, p = 0,0001. Predicción cumplida.
2. **¿Cuenta la longitud por sí sola? Sí.** Entre mundos de aguante parecido, se mezclan más donde los programas son más cortos: correlación de -0,50, p = 0,0001. Predicción cumplida.
3. **¿Acierta la regla? Sí.** De los 122 mundos a los que daba menos de un 10 %, la mezcla se impone en 3, un 2,5 %, p = 5e-6. Predicción cumplida.

**Secundarias, sin umbral.** La regla completa, en mundos que no había visto:

| Lo que dice la regla | Mundos | Prometía de media | Se impone la mezcla |
|---|---|---|---|
| Menos del 10 % | 122 | 4 % | **3** (2 %) |
| Del 10 al 30 % | 90 | 19 % | 23 (26 %) |
| Del 30 al 50 % | 45 | 39 % | 22 (49 %) |
| Más del 50 % | 43 | 68 % | **32** (74 %) |

- **Entre un mundo donde la mezcla se impone y otro donde no,** la regla daba más posibilidad al primero el 87 % de las veces. En los mundos con los que la hice, el 88 %.
- **Los dos rasgos casi no van juntos:** correlación de -0,10 entre longitud y aguante.

## Conclusión

**Dónde va a ganar la mezcla se puede saber, en buena parte, antes de que haya un solo parásito.** Bastan dos cosas de los programas: que sean cortos y que aguanten bien mezclarse.

**Encaja con lo que ya sabía.** Un programa corto no se escapa solo de los parásitos (149 y 150), así que necesita otra defensa. Y mezclarse solo sirve de defensa si los hijos salen vivos.

**Lo que no prueba:**

- Que el aguante sea la causa. La longitud la cambié yo en el 149; el aguante solo lo he mirado. **Añadido después:** el 152 lo subió, y la mezcla ganó 5 puntos de los 22 que prometía la regla.
- De dónde sale ese aguante. Todos los programas vienen de mundos donde nadie se mezclaba.
