# 061: Si todos pueden morir por accidente, ¿sigue siendo mejor tener un solo padre?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 054, mezclarse con cualquiera hundía los nacimientos a una vigésima parte y perdía casi siempre contra un solo padre (ganaba en 1 de 120 mundos). El 060 encontró por qué: los estériles contagian y no mueren nunca. Con accidentes, el contagio se apaga. ¿Deja entonces de ser malo mezclarse?

## Diseño

90 mundos nuevos (semillas 61001 a 61090). Desde el tick 5.000, cada uno muere por accidente en cada tick con probabilidad 1 entre 100, críe o no. En el tick 25.000 cada mundo se divide en dos futuros con el mismo pasado, que siguen hasta el 200.000 **con mutación**:

- **Un solo padre.**
- **Mezclándose con cualquiera** de los vivos, en cada nacimiento, como en el 054.

**La medida** es un duelo: 600 de cada población en un mundo lleno, sin mutación ni mezcla y con los mismos accidentes, 3.000 ticks. Gana quien tenga más de la mitad de los descendientes, en la media de cuatro repeticiones.

## Qué he visto antes de lanzar

En cinco semillas de fuera (61990 a 61994), que nadie se extingue, que hay entre 860 y 1.050 vivos y que el control positivo funciona. No he mirado quién gana ni cuántas crías nacen.

## Criterio

**Validez:** hacen falta 75 mundos con los dos futuros vivos y todos los duelos terminados. **Control positivo:** el futuro de un solo padre gana a su propio pasado del tick 25.000 en al menos 7 de cada 10 mundos.

**Efecto mínimo que me importa:** 7 de cada 10 mundos; la potencia es del 93 % con 90 mundos y del 89 % con 75.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **¿Aguantan los nacimientos?** Mezclándose nacen más de la mitad de crías que con un solo padre. **Predigo** que sí, en más de la mitad de los mundos.
2. **¿Quién compite mejor?** **Predigo** que un solo padre. En el 055, sin estériles que prestaran, también ganaba (58 de 90).

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Gana un padre | Los accidentes curan los nacimientos, pero mezclarse sigue teniendo un coste |
| Sí | Sin diferencia | El coste de mezclarse era la esterilidad, y se cura |
| Sí | Gana la mezcla | Mezclarse compensa cuando nadie es inmortal |
| No | Cualquiera | Con mutación y más tiempo, los accidentes no bastan |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,2) da p < 0,025.

**Secundarias, sin umbral:** cuántas crías nacen, la proporción de estériles y cuántos viven al final.

## Límites conocidos

- Con mutación aparecen estériles también sin mezclarse, así que la proporción final no mide solo el contagio.
- El duelo es sin mezcla: mide lo que valen los programas, no la costumbre de mezclarse.
- Solo pruebo una cantidad de accidentes.

## Ejecución

```sh
seq 61001 61090 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/061-dos-padres-con-accidentes/run.ts
node experiments/061-dos-padres-con-accidentes/analyze.ts
```

## Resultados

Ejecutado el 2026-12-25. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Los 90 mundos son válidos, nadie se extinguió y el futuro de un solo padre gana a su propio pasado en 90 de 90.

1. **Los nacimientos aguantan:** mezclándose nacen más de la mitad de crías que con un solo padre en 90 de 90 mundos, p = 2 × 10⁻²⁷. La mediana es 0,90 veces; en el 054, sin accidentes, era 0,05. Predicción cumplida.
2. **Un solo padre compite mejor:** la mezcla gana en 28 de 90 mundos, p = 0,0004. Predicción cumplida.

| Al final (mediana) | Un solo padre | Mezclándose |
|---|---|---|
| Estériles | 3,5 % | 7,8 % |
| Vivos | 964 | 933 |

## Conclusión

**Es la primera fila de la tabla: los accidentes curan los nacimientos, pero mezclarse sigue teniendo un coste.** La mezcla pasa de ganar en 1 de 120 mundos (054) a ganar en 28 de 90. Es más o menos lo mismo que en el 055, donde solo prestaban los que crían (32 de 90). Son experimentos distintos y no los he comparado con una prueba, pero apuntan a lo mismo: quitada la esterilidad contagiosa, queda una desventaja menor.

**De dónde viene esa desventaja, no lo sé.** Mezclándose hay el doble de estériles también con accidentes, así que parte de las crías se pierde. Pero el duelo es sin mezcla, y ahí esa pérdida no cuenta: los programas en sí son peores rivales.

**Lo que no prueba:** que mezclarse nunca compense. Aquí el mundo no cambia. En la naturaleza, una de las razones que se proponen para tener dos padres es justo adaptarse a un ambiente que cambia.

**Siguiente paso posible:** el mismo duelo en un mundo que cambia.
