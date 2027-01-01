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
