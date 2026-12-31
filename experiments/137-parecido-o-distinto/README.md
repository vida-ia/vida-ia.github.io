# 137: ¿Conviene elegir pareja parecida o distinta?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En un mundo sano, la costumbre de elegir a la pareja más parecida se extiende sola (071), en buena parte porque esquiva a los estériles (073). Con parásitos, ser distinto protege, y conviene mezclarse con extraños (136). ¿Deja de convenir elegir al parecido? ¿Conviene entonces buscar al más distinto?

## Diseño

300 mundos nuevos (semillas 137001 a 137300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. Con los programas de cada uno, **dos mitades idénticas** comparten mundo. Las dos mezclan una de cada diez crías con cualquiera, y en las dos la madre conoce a diez candidatos. Cambia con quién se queda:

- **A ciegas:** con el primero.
- **Parecido:** con el que más instrucciones tiene iguales a las suyas y en el mismo sitio.
- **Distinto:** con el que menos.

Partidas de 3.000 ticks, cuatro de cada tipo, con mutación y sin el escalón en lo que cuesta vivir: **sin parásitos**, con parásitos de **8 crías** por víctima y con los **agresivos** (20).

**La medida:** qué parte de los vivos es de cada mitad a los 1.000 ticks, de media en las partidas donde queda alguien. Gana la que pasa de la mitad.

## Qué he visto antes de lanzar

Un prototipo de 8 mundos (137931 a 137938) y **un ensayo de 30** (137901 a 137930), que no se usan. A los 1.000 ticks, mundos en que gana el primero:

| | Sin parásitos | 8 crías | Agresivos |
|---|---|---|---|
| Parecido contra a ciegas | 24 de 30 | **7 de 30** | 5 de 30 |
| Distinto contra a ciegas | 4 de 30 | **5 de 30** | 10 de 30 |
| Distinto contra parecido | 3 de 30 | 17 de 30 | 22 de 30 |

En el prototipo, parecido contra a ciegas con 8 crías quedaba en empate. Las predicciones salen del ensayo.

## Criterio

**Validez:** hacen falta 240 mundos con alguna partida viva a los 1.000 ticks en las dos primeras parejas con parásitos de 8 crías, y en la primera sin ellos. **Control positivo:** repetir el 071. Sin parásitos, elegir al parecido gana a no elegir en la mayoría de los mundos, con p < 0,05.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **Con 8 crías, parecido contra a ciegas.** **Predigo** que elegir al parecido pierde en la mayoría.
2. **Con 8 crías, distinto contra a ciegas.** **Predigo** que elegir al distinto también pierde en la mayoría.
3. **¿Es por los parásitos?** Mundos en que a elegir al parecido le va peor con parásitos que sin ellos. **Predigo** que la mayoría. En el ensayo, 27 de 30.

**Potencia:** con 240 mundos, 90 % en cada una si la proporción real es de 62 de cada 100.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Pierde | Pierde | Sí | Los parásitos dan la vuelta a la ventaja de elegir al parecido, y lo mejor es no elegir |
| Pierde | Gana | Sí | Con parásitos conviene buscar al distinto |
| No se ve | Cualquiera | Sí | Los parásitos le quitan ventaja, y no veo que llegue a perder |
| Gana | Cualquiera | Cualquiera | Elegir al parecido sigue conviniendo |

**Secundarias, sin umbral:** distinto contra parecido, lo mismo con los agresivos y a los 250, 500 y 3.000 ticks.

## Límites conocidos

- **«El más distinto de diez» es un extremo.** Suele ser alguien raro, y a veces estéril o muy corto. Un término medio podría ir mejor, y no lo pruebo.
- Las dos mitades eligen pareja en todo el mundo, también en la otra mitad.
- El parecido se mide instrucción a instrucción en el mismo sitio. Un programa con una de más al principio parece muy distinto, y para el parásito no lo es.
- Son 3.000 ticks. A la larga, elegir al parecido salía mal también en mundos sanos (088).

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 137001 137300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/137-parecido-o-distinto/run.ts
node experiments/137-parecido-o-distinto/analyze.ts
```

## Resultados

Ejecutado la mañana del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 240. **Control positivo:** se repite el 071. Sin parásitos, elegir al parecido gana a no elegir en 238 de 300, p = 2e-25.

1. **Con 8 crías, parecido contra a ciegas:** elegir al parecido gana solo en 93 de 300 mundos, p = 4e-11. Predicción cumplida.
2. **Con 8 crías, distinto contra a ciegas:** elegir al distinto gana solo en 54 de 300, p = 2e-30. Predicción cumplida.
3. **¿Es por los parásitos? Sí.** A elegir al parecido le va peor con ellos que sin ellos en 269 de 300, p = 2e-48. Predicción cumplida.

| Mundos en que gana el primero, a los 1.000 ticks | Sin parásitos | 8 crías | Agresivos |
|---|---|---|---|
| Parecido contra a ciegas | **238 de 300** | **93 de 300** | 51 de 297 |
| Distinto contra a ciegas | 21 de 300 | **54 de 300** | 82 de 299 |
| Distinto contra parecido | 14 de 300 | 144 de 300 | 186 de 300 |

**Tarda un poco en notarse.** Con 8 crías, elegir al parecido todavía gana a los 250 ticks (176 de 300), y a los 500 ya pierde (106 de 300).

## Conclusión

**Los parásitos dan la vuelta a la ventaja de elegir a quien se te parece.** En un mundo sano conviene, en buena parte porque esquiva a los estériles. Con parásitos, esos hijos tan iguales salen caros.

**Pero buscar al más distinto tampoco compensa.** El más raro de diez suele ser alguien que funciona mal. Con parásitos agresivos ya va mejor que elegir al parecido, y aun así pierde contra no elegir.

**Lo que no prueba:**

- Que lo mejor sea no elegir. Solo probé los dos extremos, y un término medio podría ganar.
- Por qué pierde el más distinto. Que suela ser defectuoso es lo que supongo, no lo he medido.
