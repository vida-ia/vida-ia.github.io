# 154: ¿Sigue ganando la mezcla si ser dañino cuesta?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 153 la mezcla fue ganando mundos sin parar, hasta 135 de 299 a los 72.000 ticks. Mientras tanto los parásitos empeoraban sin freno, porque aquí ser agresivo no les cuesta nada. En el 145 les puse un precio y se quedaron en unas 6 crías por víctima. **¿Sigue avanzando la mezcla contra parásitos que se frenan solos?**

## Diseño

240 mundos nuevos (semillas 154001 a 154240), con las partidas largas del 153: mitad que mezcla todas sus crías y mitad que se reproduce sola, con los mismos programas. Una de cada cien crías cambia de costumbre, cada cría mide lo mismo que su madre, la longitud no cuesta nada, y los parásitos empiezan dejando 3 crías y evolucionan durante 72.000 ticks. Una partida de cada tipo por mundo:

- **Gratis:** dejar más crías no le cuesta nada al parásito. Como en el 153.
- **Con precio:** dejar más crías le acorta la vida, con el precio del 145.

**La medida** es la del 153: nueve tramos de 8.000 ticks, y la mezcla tiene un mundo en un tramo si de media se mezclan más de la mitad de los vivos.

## Qué he visto antes de lanzar

Un prototipo de 5 mundos (154931 a 154935) y **un ensayo de 20** (154901 a 154920), que no se usan. Los números del ensayo:

| | Gratis | Con precio |
|---|---|---|
| Mundos de la mezcla a los 24.000 ticks | 7 de 20 | 2 de 20 |
| Mundos de la mezcla a los 72.000 | **9** | **0** |
| Crías por víctima, al final | 22 | 7 |
| Víctimas que matan en total (mediana) | 153.240 | 68.994 |

Con precio, los 2 mundos que tenía los perdió.

## Criterio

**Validez:** hacen falta 200 mundos con víctimas vivas a los 24.000 y a los 72.000 ticks en las dos partidas. **Control positivo:** los parásitos con precio acaban dejando menos crías en la mayoría de los mundos, con p < 0,05.

Tres pruebas principales, umbral p < 0,0167 cada una:

1. **¿Gana menos mundos con precio?** De los mundos que la mezcla tiene al final con un solo tipo de parásito, **predigo** que la mayoría son con los gratis. Binomial bilateral.
2. **¿Se queda en pocos?** **Predigo** que con precio tiene al final menos del 15 % de los mundos. Binomial de una cola.
3. **¿Deja de avanzar?** Cuento lo que la mezcla gana o pierde en cada mundo entre los 24.000 y los 72.000 ticks. De los mundos donde eso es distinto en las dos partidas, **predigo** que en la mayoría le va mejor con los gratis. Binomial bilateral.

**Potencia:** para la primera espero unos 100 mundos, de sobra. La segunda se vería el 89 % de las veces si la proporción real es del 8 %, y el 55 % si es del 10 %. Para la tercera espero unos 40; con 35, el 85 % si ocho de cada diez son con los gratis.

| Cumplen | Lectura |
|---|---|
| Las tres | La mezcla avanza solo mientras los parásitos empeoran |
| La 1 y la 2, sin la 3 | Gana menos mundos, pero no sé si también deja de avanzar |
| La 1 y la 3, sin la 2 | Avanza menos, aunque todavía tiene bastantes mundos |
| Falla la 1 | La mezcla no dependía de que los parásitos se descontrolaran |

**Secundarias, sin umbral:** mundos que gana y pierde en cada tramo, y cuántos conserva de los que tenía a los 24.000 ticks.

## Límites conocidos

- Un solo precio. Con uno más bajo, los parásitos se pararían más arriba (146) y podría salir otra cosa.
- El precio les acorta la vida, así que también hay menos parásitos. No separo que sean menos de que sean más mansos.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`. Son 240 mundos porque cada uno lleva dos partidas largas.

```sh
seq 154001 154240 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/154-si-ser-danino-cuesta/run.ts
node experiments/154-si-ser-danino-cuesta/analyze.ts
```

## Resultados

Ejecutado la mañana del 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 240 mundos; pedía 200. **Control positivo:** los parásitos con precio acaban dejando menos crías en 239 de 240, 6 contra 24 en la mediana.

1. **¿Gana menos mundos con precio? Sí.** De los 116 mundos que la mezcla tiene al final con un solo tipo de parásito, 114 son con los gratis, p = 2e-31. Predicción cumplida.
2. **¿Se queda en pocos? Sí.** Con precio tiene 12 mundos de 240, un 5 %, p = 8e-7. Predicción cumplida.
3. **¿Deja de avanzar? Sí.** Entre los 24.000 y los 72.000 ticks le va distinto en 59 mundos, y en 51 le va mejor con los gratis, p = 9e-9. Predicción cumplida.

| Mundos de la mezcla | 8.000 ticks | 24.000 | 40.000 | 56.000 | 72.000 |
|---|---|---|---|---|---|
| Gratis | 30 | 84 | 96 | 118 | **124** |
| Con precio | 15 | 15 | 13 | 9 | **12** |

**Secundaria, sin umbral. Con precio no hay trinquete:** de los 15 mundos que tenía a los 24.000 ticks conserva 6. Con los gratis conserva 81 de 84.

**Lo del 153 se repite** en mundos nuevos: con los gratis la mezcla acaba teniendo 124 de 240, un 52 %. Allí fue un 45 %.

## Conclusión

**La mezcla no avanza porque pase el tiempo, sino porque los parásitos no paran de empeorar.** Si ser agresivo les cuesta, se quedan en unas 6 crías, y mezclarse vuelve a ser cosa de unos pocos mundos.

**Lo que mantiene el sexo en estos mundos es una carrera que no se acaba.** En cuanto los parásitos tienen una razón para frenar, tener un solo padre vuelve a salir mejor.

**Lo que no prueba:**

- Si importa que los parásitos sean **cada vez** peores, o basta con que sean muy agresivos.
- Si es por ser más mansos o por ser menos. Con precio quedan unos 500 parásitos y gratis unos 7.800.
- Qué pasa con otros precios.
