# 088: ¿Elegir hace rentable la mezcla?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 086 la mezcla deshacía las mejoras raras, y en el 087 elegir a la pareja más parecida salvaba muchas. Si esa fuera la causa principal de que mezclarse salga a perder, una población que elige debería acercarse a la de un solo padre. ¿Lo hace, cuando evoluciona de verdad, con mutación?

## Antecedentes

Los experimentos 063, 085, 086 y 087. No he buscado trabajos nuevos.

## Diseño

El del 085, con otros futuros. 150 mundos nuevos (semillas 88001 a 88150). Cada uno vive 25.000 ticks con un solo padre y comida en migajas. Entonces la comida pasa a banquetes y el mundo se divide en tres futuros con el mismo pasado, de 40.000 ticks con mutación:

- **Un solo padre.**
- **A ciegas:** cada cría se mezcla con cualquiera de los vivos.
- **Eligiendo:** la madre se queda con el más parecido de treinta, gratis, como en el 087.

Al final se enfrentan por parejas: 600 de cada uno, sin mutación ni mezcla, 3.000 ticks, cuatro partidas, la mitad con los lados cambiados. Gana quien deje más de la mitad de los descendientes.

## Qué he visto antes de lanzar

Veinte mundos de ensayo (88901 a 88920), que no se usan:

- Eligiendo gana a un solo padre en 2 de 20.
- Eligiendo gana a la mezcla a ciegas en 9 de 20.
- A ciegas gana a un solo padre en 4 de 20.

Después del 087 yo esperaba que elegir ayudara. El ensayo dice que no, y mis predicciones ya lo tienen en cuenta.

## Criterio

**Validez:** hacen falta 125 mundos con los tres futuros vivos y todos los duelos terminados. **Control positivo:** un solo padre gana a su propio pasado, el de antes del cambio, en al menos 7 de cada 10.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Sale a cuenta mezclarse si se elige?** Eligiendo contra un solo padre. **Predigo** que sigue ganando un solo padre.
2. **¿Compite mejor que a ciegas?** Eligiendo contra a ciegas. **Predigo** que no hay diferencia grande: prueba de equivalencia, margen de 0,20.

**Potencia:** con 150 mundos, 99 % para ver una ventaja de 70 de cada 100, y otro tanto para la equivalencia si no hay ninguna diferencia. Si la real es de 55 de cada 100, la equivalencia baja al 95 %.

| 1 | 2 | Lectura |
|---|---|---|
| Gana un padre | Sin diferencia grande | Proteger mejoras ya hechas no arregla el negocio: el coste principal es otro |
| Gana un padre | Gana eligiendo | Deshacer mejoras era parte del coste, no todo |
| Sin diferencia grande, o gana eligiendo | Cualquiera | Deshacer mejoras era el coste |
| Otra cosa | | Se cuenta tal cual |

**Secundarias, sin umbral:** a ciegas contra un solo padre, estériles, nacimientos, vivos y longitud.

## Límites conocidos

- El duelo es sin mezcla: mide lo que valen los programas, no la costumbre.
- Elegir puede frenar también lo bueno de mezclar. Aquí solo veo el saldo.
- Todos los nacimientos se mezclan.

## Ejecución

```sh
seq 88001 88150 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/088-elegir-compensa/run.ts
node experiments/088-elegir-compensa/analyze.ts
```

## Resultados

Ejecutado el mediodía del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Los 150 mundos son válidos y un solo padre gana a su propio pasado en 148.

1. **Elegir no hace rentable la mezcla:** gana a un solo padre en 16 de 150 mundos, p = 2e-24. Predicción cumplida.
2. **Y compite peor que a ciegas:** gana en 50 de 149, p = 0,00007. Yo esperaba que no hubiera diferencia grande. **Predicción fallada.**

| Mediana de 150 mundos | Un solo padre | A ciegas | Eligiendo |
|---|---|---|---|
| Estériles | 4,5 % | 9,3 % | 5,0 % |
| Crías nacidas, frente a un solo padre | 1 | 0,92 | 0,99 |
| Vivos | 879 | 869 | 894 |
| Instrucciones por programa | 18,5 | 18,2 | 18,1 |

**Secundaria:** a ciegas gana a un solo padre en 30 de 149. Se repiten el 063 y el 085.

## Conclusión

**Es la última fila de la tabla: no lo había previsto.** Las poblaciones que eligen parecen sanas: pocas crías estériles y casi tantos nacimientos como con un solo padre. Y aun así sus programas son los peores rivales de los tres.

**Esto rebaja el 086.** Es verdad que la mezcla deshace mejoras raras, y que elegir las protege. Pero esas mejoras ya venían hechas, con muchos cambios juntos. Cuando hay que encontrarlas desde cero, protegerlas así no sirve, y elegir incluso estorba.

**Mi sospecha,** pensada después de ver el resultado: elegir al más parecido castiga cualquier novedad. Quien lleva un cambio nuevo se parece un poco menos al resto, así que casi nadie lo toma como pareja y su cambio solo pasa por sus propias crías, que además pierden trozos al mezclarse. Lo nuevo se apagaría antes de demostrar si es bueno.

**Lo que no prueba:** esa sospecha. Aquí solo mido el saldo final.

**Siguiente paso posible:** soltar una marca que no hace nada, ni buena ni mala, y ver si elegir la borra.
