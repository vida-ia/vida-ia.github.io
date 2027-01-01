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
