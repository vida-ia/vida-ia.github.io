# 043: ¿Aguantan las dos si cada una gana en su casa?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de cruzar los datos.

## Pregunta

Al abrir la barrera, en 54 de los 102 mundos separados una población acaba ocupándolo todo, y en 48 quedan las dos (042). ¿Se podía saber de antemano por cómo competían al abrirla?

La separación mide si cada población va mejor en su lado **que en el otro**. Eso no exige que gane en su lado: una puede ser mejor en los dos sitios, con más diferencia en uno. La idea clásica es que dos poblaciones conviven si cada una gana en su casa.

## Diseño

No se simula nada nuevo. Se cruzan dos datos que ya existen y que no se habían relacionado:

- **Del 041:** los trasplantes en el tick 100.000, justo al abrir. `c` es la parte de los supervivientes que desciende del lado de migajas compitiendo con migajas, y `f`, compitiendo con banquetes.
- **Del 042:** si en el tick 200.000 al menos el 90 % desciende de un mismo lado, y de cuál.

Con ellos se calculan:

- **Defensa más débil:** `min(c, 1 − f)`. Es lo que saca en su propia casa la población que peor la defiende. Por encima de 0,5, las dos ganan en casa.
- **Fuerza global del lado de migajas:** `c + f`. Por encima de 1, gana más en conjunto.

## Criterio

**Validez:** la ventaja al abrir debe coincidir en los dos ficheros de cada semilla. Si no, el programa se para.

Dos pruebas principales, bilaterales, por permutación (20.000 repartos), umbral p < 0,025 cada una:

1. **Defensa más débil,** 48 mundos donde quedan las dos frente a 54 sustituidos. **Predigo** que es mayor donde quedan las dos.
2. **Fuerza global del lado de migajas,** entre los 54 sustituidos: 21 donde gana ese lado frente a 33 donde gana el otro. **Predigo** que es mayor donde gana.

| 1 | 2 | Conclusión |
|---|---|---|
| Como predigo | Como predigo | La competición al abrir anticipa si aguantan las dos y quién se queda |
| Como predigo | Sin diferencia | Anticipa si aguantan, pero no quién gana |
| Sin diferencia | Como predigo | Anticipa quién gana, pero no si aguantan |
| Sin diferencia | Sin diferencia | No hay indicios de que el trasplante anticipe nada |

Un resultado al revés de lo predicho contradice la idea.

**Descriptivo:** cuántos quedan sustituidos con las dos ganando en casa y sin ello; si la ventaja local sola separa igual de bien los dos grupos; y las mismas cuentas en los 78 nunca separados.

## Límites conocidos

- Los mundos ya existen y conozco los totales de cada grupo. Lo que no he mirado es la relación entre las dos medidas.
- El trasplante compite sin mutación durante 5.000 ticks y a mitades. Los 100.000 ticks siguientes tienen evolución y dos zonas comunicadas.
- Es una relación, no una causa. Si sale, hay que repetirla con mundos nuevos.

## Resultados

Analizado el 2026-12-23. Datos en `results.json`.

**Validez:** se cumple. Las 180 semillas coinciden en los dos ficheros.

| Separados al abrir | Medianas | Superioridad | p |
|---|---|---|---|
| 1. Defensa más débil: quedan las dos (48) frente a sustituidos (54) | 0,89 y 0,73 | 0,69 | 0,0006 |
| 2. Fuerza global de migajas: gana ese lado (21) frente al otro (33) | 1,14 y 0,95 | 0,78 | 0,0004 |

La superioridad es la probabilidad de que un mundo del primer grupo supere a uno del segundo; 0,5 es ninguna diferencia.

## Conclusión

**Se cumplen las dos predicciones.** Cómo compiten al abrir la barrera se relaciona con si aguantan las dos y con quién se queda.

**Pero ganar en casa no basta.** En 99 de los 102 mundos las dos poblaciones ganaban en su casa, y aun así 52 acabaron con una sola. La idea clásica, como frontera entre convivir y no convivir, no sirve aquí. Lo que se relaciona con aguantar es ganar por mucho.

**No es una medida mejor que la de siempre.** La ventaja local sola separa los grupos casi igual (superioridad 0,66, p = 0,003).

**Predice mal cada caso.** Apostar por la población más fuerte acierta en 35 de 54. Apostar siempre por el lado de banquetes habría acertado 33.

En los nunca separados no se ve ninguna de las dos relaciones (p = 0,67 y 0,38).

**Falta repetirlo** con mundos nuevos, como estaba previsto: la relación se ha buscado en mundos que ya conocía.

**Corrección posterior (044):** con mundos nuevos se repite la relación de la prueba 1, pero no la de la prueba 2 (p = 0,51). No hay que fiarse de la fuerza global para saber quién se queda.
