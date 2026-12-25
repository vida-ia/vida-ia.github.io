# 060: ¿Se cura la esterilidad si nadie vive para siempre?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Si cualquiera puede ser pareja, los estériles se extienden (057) porque su esterilidad se contagia (058). Pero una pareja estéril solo deja estéril a una de cada tres crías. Si todos vivieran lo mismo, cada generación tendría un tercio de los estériles de la anterior, y el contagio se apagaría solo. Para mantenerse, un estéril tendría que vivir unas tres veces más que un fértil.

Aquí nadie muere de viejo. Mirando después del 058 cuatro mundos donde dejaban de nacer crías, los encontré llenos de programas que comen más de lo que gastan, no crían y acumulan energía sin límite. **Mi hipótesis: el problema no es solo el contagio, es el contagio más la inmortalidad.** Si todos pueden morir por accidente, debería curarse.

## Diseño

**Poblaciones nuevas** (semillas 60001 a 60090), hechas como en el 058: 25.000 ticks con un solo padre y 25.000 mezclando con quien cría. De cada una salen 1.200 fundadores fértiles a un mundo lleno, sin mutación y con cualquiera de los vivos como pareja. Los mismos fundadores siguen 30.000 ticks de tres maneras:

- **Sin accidentes,** como hasta ahora.
- **Pocos:** en cada tick, cada uno muere con probabilidad 1 entre 1.000, críe o no.
- **Muchos:** 1 entre 100.

Quien muere por accidente pierde su energía. **La medida** es la proporción de estériles entre los vivos en el tick 30.000, con la prueba de fertilidad del 058.

**Lo que dice la cuenta:** al principio, un fértil vive unos 90 ticks. Con 1 entre 100, un estéril viviría como mucho unos 100, y no llega a tres veces más. Con 1 entre 1.000 podría vivir hasta 1.000, así que pocos accidentes podrían no bastar. Con todos muriendo igual, los estériles deberían quedarse por debajo del 1 %.

## Qué he visto antes de lanzar

En cuatro semillas de fuera (60990 a 60993), solo que las poblaciones sobreviven a los accidentes, con unos 900 vivos si son muchos y 1.200 si son pocos, y que con muchos nacen más crías. No he mirado cuántos estériles hay.

## Criterio

**Validez:** hacen falta 75 mundos donde ninguna de las tres poblaciones se extinga. **Control positivo:** sin accidentes, los estériles llegan al 5 % en al menos la mitad de los mundos válidos. Si no, no hay nada que curar.

**Efecto mínimo que me importa:** 7 de cada 10 mundos; la potencia es del 93 % con 90 mundos y del 89 % con 75.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **¿Mejora?** Con muchos accidentes hay menor proporción de estériles que sin ellos. **Predigo** que sí.
2. **¿Se cura?** Con muchos accidentes la proporción se queda por debajo del 5 % en más de la mitad de los mundos. **Predigo** que sí.

| 1 | 2 | Lectura |
|---|---|---|
| Menor | Sí | La inmortalidad es parte del problema: sin ella, el contagio se apaga |
| Menor | No | Morir por accidente ayuda, pero la cuenta está incompleta |
| Sin diferencia o mayor | No | La hipótesis está mal |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,2) da p < 0,025.

**Secundarias, sin umbral:** lo mismo con pocos accidentes, la proporción en cada momento, los nacimientos y en cuántos mundos dejan casi de nacer crías.

## Límites conocidos

- Los accidentes también dejan sitio y comida libres. Si mejora, no sabré separar eso de quitar a los inmortales.
- La cuenta supone que todos los estériles contagian igual y que la población no cambia. Es una guía, no un modelo.
- Que una cría sea fértil en la prueba no quiere decir que críe en el mundo grande. El 058 ya enseñó que no es lo mismo.

## Ejecución

```sh
seq 60001 60090 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/060-morir-al-azar/run.ts
node experiments/060-morir-al-azar/analyze.ts
```

## Resultados

Ejecutado el 2026-12-25. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Quedan 84 mundos válidos de los 75 necesarios, y sin accidentes los estériles llegan al 5 % en 76 de ellos. Los otros 6 mundos no cuentan porque alguna población se extinguió: las 6 con muchos accidentes, y en uno de esos mundos también con pocos.

1. **¿Mejora?** Con muchos accidentes hay menos estériles en 81 de 81 mundos, con 3 empates, p = 8 × 10⁻²⁵. Predicción cumplida.
2. **¿Se cura?** Se quedan por debajo del 5 % en 83 de 84 mundos, p = 9 × 10⁻²⁴. Predicción cumplida.

| Proporción de estériles (mediana) | Al principio | 1.000 | 3.000 | 10.000 | 30.000 |
|---|---|---|---|---|---|
| Sin accidentes | 0 % | 4 % | 12 % | 38 % | 47 % |
| Pocos (1 entre 1.000) | 0 % | 2 % | 3 % | 2 % | 0,2 % |
| Muchos (1 entre 100) | 0 % | 0 % | 0 % | 0 % | 0 % |

También con pocos accidentes hay menos estériles que sin ellos, en 72 de 81 mundos. Pero no siempre basta: en uno de cada cuatro mundos siguen siendo más del 25 %.

Nacen más crías cuantos más accidentes hay: 164.000 sin ellos, 335.000 con pocos y 515.000 con muchos (medianas). Sin accidentes, en 5 mundos casi dejan de nacer; con accidentes, en ninguno.

## Conclusión

**Es la primera fila de la tabla: la inmortalidad es parte del problema.** Contagiar a una de cada tres crías no basta para mantenerse. Hace falta, además, que los estériles duren mucho más que los fértiles, y aquí duran porque nadie muere de viejo. En cuanto todos pueden morir por accidente, el contagio se apaga, como decía la cuenta.

**Lo que no separa:** los accidentes también dejan sitio y comida libres. Y curarse tiene un precio: 6 de 90 poblaciones no aguantaron tantos accidentes.

**Con esto se cierra la pregunta que abrió el 054.** Los nacimientos se hundían al mezclarse con cualquiera porque de vez en cuando la mezcla estropea un programa, el trozo estropeado se presta y se contagia, y quien no cría no muere.

**Siguiente paso posible:** en un mundo con accidentes, ¿sigue siendo mejor tener un solo padre?
