# 006: Cómo surgieron los ladrones

**Exploratorio, sin prerregistro.** Sirve para generar hipótesis, no para confirmarlas. Son cuatro casos.

Se repitieron los cuatro mundos ladrones del 004 guardando la genealogía. Para el genoma más común del final se reconstruyó toda la cadena de mutaciones desde el ancestro, y se midió cuánto roba cada antepasado solo en un mundo.

## Resultados

| Mundo | Tick | Mutación que dispara el robo | Robo antes | Robo después |
|---|---|---|---|---|
| 2011 | 25.953 | Se inserta `SENSE_ORG`; ya tenía `ATTACK` desde el tick 1.439 | 0,6 % | 8,2 % |
| 2017 | 101.684 | `JGT` pasa a `ATTACK`; ya tenía `SENSE_ORG` | 0 % | 8,5 % |
| 2030 | 80.601 | `RAND` pasa a `ATTACK`; ya tenía `SENSE_ORG` | 0 % | 15,6 % |
| 2038 | 79.935 | Se inserta `ATTACK`; ya tenía `SENSE_ORG` | 0 % | 8,2 % |

1. **El robo aparece de golpe, con una sola mutación**, sobre un genoma que llevaba decenas de mutaciones acumuladas.
2. **Ver y atacar van juntos.** En los cuatro casos el primer ladrón tiene `SENSE_ORG` y `ATTACK`. En tres, la vista llegó antes, cuando aún no había a quién robar: servía para otra cosa.
3. **2011 llevó un ataque casi inútil** durante 24.500 ticks, hasta que apareció la vista.

**Quitar la vista** elimina el robo en los cuatro, pero solo 2030 da una prueba limpia: roba 0,2 % y su población sube de 971 a 1.199. En los otros tres la población cae a entre 91 y 182, porque el programa depende de esa instrucción para funcionar.

## Lo que NO explica

La ventana temprana del 004 no se debe a que se pierda la vista. En los 36 mundos sin ladrones, `SENSE_ORG` es mayoritario en 5 a los 50.000 ticks y en 17 a los 500.000. Tener vista no basta.

## Corrección al 005

El 005 concluyó que no se veía un camino de un solo paso. Aquí el paso final sí es uno solo, sobre el genoma adecuado. Además, aquella prueba introducía cada mutante como un único organismo, y un mutante solitario suele perderse por azar aunque sea ventajoso. Era poco sensible. El 007 lo repite sin ese problema.

## Ejecución

`trace.ts SEMILLA TICKS`, después `ancestors.ts SEMILLA` y por último `sight.ts blind` o `sight.ts history`.
