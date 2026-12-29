# 087: ¿Elegir pareja salva las mejoras?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 086, la mezcla deshacía una mejora rara en la mitad de los mundos, porque quien la lleva cría casi siempre con alguien que no la tiene. Si cada madre elige a la pareja que más se le parece, ¿se salva?

## Antecedentes

- El 086, y el 070 al 076, donde elegir a la pareja más parecida se extendía sola. En el 073 vi una razón: estropea menos crías. Esta podría ser otra.
- Que emparejarse con parecidos ayuda a conservar combinaciones buenas de genes es una idea conocida en biología. No he buscado trabajos nuevos.

## Diseño

200 mundos nuevos (semillas 87001 a 87200), con la misma preparación del 086: un programa mejorado, que él solo gana a la población antigua por 9 a 1, y 60 copias suyas entre 1.140 antiguos. Pasan 10.000 ticks sin mutación, de cuatro formas:

- **Un solo padre.**
- **A ciegas:** cada cría se mezcla con cualquiera de los vivos.
- **Entre diez:** la madre conoce a diez vivos al azar y se queda con el más parecido.
- **Entre treinta:** igual, con treinta.

Nadie sabe quién ha mejorado. El parecido cuenta instrucciones idénticas en el mismo sitio, como en el 070. Elegir es gratis.

Siendo una de cada veinte, entre diez candidatos no hay ningún mejorado seis de cada diez veces; entre treinta, dos de cada diez. Por eso espero que importe cuántos se miran.

**La medida** es la del 086: un duelo contra la población que deja un solo padre. La mejora está **deshecha** si la mezcla se queda con el 25 % de los descendientes o menos.

## Qué he visto antes de lanzar

Veinte mundos de ensayo (87901 a 87920), que no se usan. La mejora se deshace a ciegas en 10, entre diez en 7 y entre treinta en 4. Entre diez salva 4 y pierde 1; entre treinta no pierde ninguna que las otras salvaran.

## Criterio

**Validez:** un mundo cuenta si aparece un programa mejorado y con un solo padre se impone a la población antigua por 9 a 1. Hacen falta 150.

Dos pruebas principales, binomiales y bilaterales, sobre los mundos en que la mejora se deshace en un caso y en el otro no, umbral p < 0,025 cada una:

1. **¿Elegir salva mejoras?** Entre treinta contra a ciegas. **Predigo** que sí.
2. **¿Importa a cuántos se mira?** Entre treinta contra entre diez. **Predigo** que treinta salva más.

**Potencia,** por simulación, con 170 mundos: si salva en 20 de cada 100 mundos y estropea en 5, 96 %; si salva en 15 y estropea en 5, 73 %; si salva en 12 y estropea en 3, 78 %. La segunda prueba va, por tanto, más justa que la primera.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Elegir protege las mejoras raras, y más cuanto más se mira |
| Sí | Sin decidir | Protege, pero no sé si mirar a más de diez añade algo |
| No | Cualquiera | Parecerse no basta para encontrar a quien también ha mejorado |

**Secundarias, sin umbral:** entre diez contra a ciegas, y cuántos mundos ganan o empatan en cada caso.

## Límites conocidos

- Elegir también reduce la mezcla efectiva: entre parecidos se intercambia menos. No separo una cosa de la otra.
- Sin mutación, no mide si elegir frena mejoras futuras.
- La mejora acumula 40.000 ticks de cambios, así que se parece menos a los antiguos que una recién aparecida. Con una reciente, elegir ayudaría menos.

## Ejecución

```sh
seq 87001 87200 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/087-elegir-salva/run.ts
node experiments/087-elegir-salva/analyze.ts
```

## Resultados

Ejecutado el mediodía del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez:** se cumple, con 173 mundos.

1. **Elegir salva mejoras:** entre treinta se salva en 59 mundos en que a ciegas se deshace, y al revés solo en 8, p = 1e-10. Predicción cumplida.
2. **Importa a cuántos se mira:** entre treinta salva 37 que entre diez se pierden, y al revés 7, p = 5e-6. Predicción cumplida.

| De 173 mundos | A ciegas | Entre diez | Entre treinta |
|---|---|---|---|
| Deshecha | 92 | 71 | 41 |
| Empate exacto | 36 | 84 | 114 |
| Ganancia | 12 | 2 | 5 |

El resto queda entre medias.

**Secundaria, sin umbral:** entre diez también salva más que a ciegas, 37 contra 16.

## Conclusión

**Elegir a quien se te parece protege las mejoras raras, y más cuanto más se mira.** Nadie sabe quién ha mejorado: basta con que los que llevan la mejora se parezcan entre sí más que a los demás.

**Tiene un precio.** A ciegas, la mezcla supera a la mejora en 12 mundos; eligiendo, en 2 y en 5. Elegir conserva lo bueno que ya hay y a cambio combina menos.

Para la serie de elegir pareja, del 070 al 078, puede ser otra razón de que la costumbre se extienda. Aquí no la dejo evolucionar, así que no lo pruebo.

**Lo que no prueba:** que elegir haga rentable la mezcla cuando además hay mutación.

**Siguiente paso posible:** justo eso. Dejar evolucionar con mutación a poblaciones que eligen, que se mezclan a ciegas y que tienen un solo padre, y ver si la que elige deja de perder.
