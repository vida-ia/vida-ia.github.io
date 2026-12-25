# 054: ¿Y si cualquiera puede mezclarse con cualquiera?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 053, las poblaciones que se mezclaban con sus vecinos acabaron compitiendo peor que las de un solo padre: ganaron en 33 de 90 mundos, p = 0,015. Yo esperaba lo contrario. ¿Se repite? ¿Y qué pasa con una dosis mucho mayor, si la pareja puede vivir en cualquier parte?

## Diseño

120 mundos normales nuevos (semillas 54001 a 54120) hasta el tick 25.000. Desde ahí, tres futuros hasta el tick 200.000:

- **Un padre:** como siempre.
- **Vecino:** como en el 053. Se mezcla cerca del 6 % de los nacimientos, a menudo entre parientes.
- **Cualquiera:** la pareja se elige al azar entre todos los vivos. Se mezclan casi todos los nacimientos, y casi nunca entre parientes cercanos.

La mezcla y el duelo son los del 053: un bloque del mismo sitio, y 600 contra 600 en un mundo lleno, sin mutación ni mezcla, 3.000 ticks, media de 4.

## Ensayo previo

`pilot.ts`, en seis mundos aparte (semillas 54901 a 54906), sin comparar quién gana. Al empezar a mezclarse con cualquiera, ninguna población se extinguió en 35.000 ticks, pero los nacimientos por tick bajaron a entre la mitad y una veintinueveava parte. No sé por qué. La predicción 2 ya cuenta con esto.

## Criterio

**Control positivo y validez:** el futuro de un padre gana a su población del tick 25.000 en al menos 7 de cada 10 mundos, y hay al menos 100 mundos con todas las medidas. Si una población que se mezcla se extingue, cuenta como derrota. Si se extingue la de un padre, el mundo queda fuera.

**Efecto mínimo que me importa:** que uno gane en al menos 7 de cada 10 mundos; la potencia es del 99 %. Para un efecto como el del 053 (57 de 90) es del 72 %.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una:

1. **¿Se repite el 053?** Un padre contra vecino. **Predigo** que gana un padre en más de la mitad.
2. **¿Y con cualquiera?** Un padre contra cualquiera. **Predigo** que gana un padre en más de la mitad.

| 1 | 2 | Lectura |
|---|---|---|
| Gana un padre | Gana un padre | Mezclar así perjudica, con poca dosis y con mucha |
| No hay diferencia | Gana un padre | El 053 no se confirma; perjudica la dosis alta |
| Gana un padre | No, o gana cualquiera | El daño no crece con la dosis: mi explicación del 053 está mal |
| Otra cosa | Otra cosa | Se cuenta tal cual, sin explicación |

"No hay diferencia" en la 1 solo significa ausencia si se cumple la equivalencia (margen de 0,2, p < 0,025).

**Secundarias, sin umbral:** si los que se mezclan con cualquiera ganan a la población del tick 25.000 (es decir, si aún mejoran), colonizar, longitud, vivos y nacimientos.

## Límites conocidos

- "Cualquiera" cambia dos cosas a la vez: cuántos se mezclan y con quién. No se puede saber cuál pesa.
- El duelo es sin mezcla. Quien haya evolucionado para vivir mezclándose no juega en casa.
- Mezclar por posición es tosco. Un resultado malo habla de esta forma de mezclar, no del sexo en general.

## Ejecución

```sh
seq 54001 54120 | xargs -P 2 -L 1 node --max-old-space-size=256 experiments/054-mezclar-lejos/run.ts
node experiments/054-mezclar-lejos/analyze.ts
```

## Resultados

Ejecutado el 2026-12-25. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Los 120 mundos tienen todas las medidas, ninguna población se extinguió, y el futuro de un padre gana a su población del tick 25.000 en 116 de 120.

1. **El 053 no se repite:** los que se mezclan con vecinos ganan al de un padre en 59 de 120 mundos, p = 0,93. La equivalencia se cumple, p = 0,000008. Predicción fallida.
2. **Mezclarse con cualquiera es un desastre:** ganan en 1 de 120, p = 2 × 10⁻³⁴. Predicción cumplida.

| Secundarias, sin umbral | Vecino | Cualquiera |
|---|---|---|
| Coloniza mejor que un padre | 51 de 119 | 14 de 119 |
| Nacimientos respecto a un padre (mediana) | 0,96 | 0,05 |
| Vivos al final respecto a un padre (mediana) | 1,00 | 0,77 |

Los que se mezclan con cualquiera pierden incluso contra la población del tick 25.000: ganan en 6 de 120. No es que mejoren más despacio, es que empeoran.

## Conclusión

**Mezclarse con los vecinos, a esta dosis, da casi igual. El 053 no se confirma.** Repetirlo ha servido.

**Mezclarse con cualquiera hunde a las poblaciones.** Nacen veinte veces menos crías y compiten peor que sus propios antepasados.

**Visto después (`explore.ts`):** probé los programas finales de uno en uno, solos, con comida y sin mezcla. Con mezcla entre cualquiera viven casi todos (97,5 %), pero solo cría el 1 % en 300 ticks. Con un padre cría el 67 %. Son medianas de los 120 mundos, con 150 programas por población.

**Una idea, sin probar:** ser pareja es gratis y basta con estar vivo. Quien no cría ahorra energía y aun así coloca trozos de su programa en los hijos de otros. La alternativa es más simple: mezclar programas distintos los rompe.

**Siguiente paso:** el 055 separa las dos ideas. La misma mezcla, pero solo puede ser pareja quien cría.
