# 041: Si se abre la barrera, ¿siguen siendo dos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

Con una barrera que deja pasar 1 de cada 100 intentos se separan más mundos (040). Si después se quita, ¿queda algo de esa separación, o el contacto la borra y todo acaba como si nunca hubiera habido barrera?

## Diseño

Mundos con las dos comidas durante 200.000 ticks, con tres historias. 180 semillas nuevas (41001 a 41180), las mismas en las tres:

- **`opened`:** barrera hasta el tick 100.000, paso libre después.
- **`open`:** paso libre desde el principio.
- **`closed`:** barrera hasta el final.

Se mide la ventaja local en el tick 100.000 y en el 200.000, con el trasplante de siempre. **Separado:** ventaja ≥ 0,3. Cuentan todos los mundos, no solo los que se separaron: elegirlos por eso daría ventaja a `opened`.

## Criterio

**Validez:** al menos 150 mundos medibles por historia. `opened` y `closed` deben coincidir exactamente en el tick 100.000.

Dos pruebas principales en el tick 200.000, bilaterales, umbral p < 0,025 cada una:

1. **`opened` frente a `open`** (Fisher). **Predigo** más separados en `opened`: el 039 mostró que la separación tiene memoria.
2. **`opened` frente a `closed`** (binomial sobre las semillas en las que discrepan). **Predigo** menos separados en `opened`: el contacto deshace parte.

| 1 | 2 | Conclusión |
|---|---|---|
| Más | Menos | La historia deja huella, pero el contacto la va borrando |
| Más | Sin diferencia | Las poblaciones separadas aguantan el contacto |
| Sin diferencia | Menos | No hay indicios de huella: el contacto deshace lo que hizo la barrera |
| Sin diferencia | Sin diferencia | No se distingue |

**Descriptivo:** de los separados en el tick 100.000, cuántos siguen en el 200.000, en cada historia.

## Límites conocidos

- Con 180 por grupo, una diferencia entre el 16 % y el 30 % se detectaría en torno a ocho de cada diez veces.
- 100.000 ticks de contacto pueden ser pocos para borrarla del todo.

Sin piloto.

## Ejecución

```sh
for i in $(seq 41001 41180); do for h in opened open closed; do echo $i $h; done; done \
  | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/041-abrir-la-barrera/run.ts
node experiments/041-abrir-la-barrera/analyze.ts
```

## Resultados

Ejecutado entre el 2026-12-22 y el 2026-12-23. Datos en `results.json`. El equipo se suspendió siete horas a mitad y el proceso siguió después.

**Validez:** se cumple. Los 540 mundos son medibles, y `opened` y `closed` coinciden en las 180 semillas en el tick 100.000.

| Mundos separados, de 180 | Tick 100.000 | Tick 200.000 | Siguen separados |
|---|---|---|---|
| Barrera hasta el final | 102 | 107 | 78 de 102 |
| Barrera que se abre | 102 | 44 | 37 de 102 |
| Paso libre siempre | 34 | 28 | 15 de 34 |

1. **Barrera que se abre frente a paso libre:** 44 y 28, p = 0,048. No llega al umbral de 0,025.
2. **Barrera que se abre frente a cerrada:** en 70 semillas solo queda separada la cerrada y en 7 solo la abierta, p = 4e-14.

## Conclusión

**Se cumple una predicción de dos.** El contacto deshace la mayor parte de lo que hizo la barrera. Que quede huella 100.000 ticks después no se demuestra; los datos apuntan a que sí, pero podría ser azar.

**Descriptivo:** las separaciones que hizo la barrera duran al abrirla más o menos lo mismo que las que surgen con paso libre (36 % y 44 %). No parecen de otra clase; con la barrera solo hay más.
