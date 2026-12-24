# 039: ¿Dura la separación?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En torno a uno de cada seis mundos con dos zonas tiene dos poblaciones especializadas en el tick 100.000 (036). ¿Es un estado que se mantiene, o una foto de algo que va y viene?

## Diseño

Se repiten desde el principio, con su misma semilla, y se siguen hasta el tick 200.000:

- **Separados:** los 29 mundos con ventaja local ≥ 0,3 en el tick 100.000 (13 del 035 y 16 del 036).
- **Sin separar:** otros 29 de los mismos experimentos, repartidos por igual entre los demás (`worlds.ts`).

En el tick 100.000 se comprueba que cada mundo es el guardado. En el 200.000 se repite el trasplante, igual que entonces.

## Criterio

**Principal:** mundos con ventaja ≥ 0,3 en el tick 200.000, separados frente a sin separar. Fisher bilateral, p < 0,05. **Predigo** que habrá más entre los que ya lo estaban.

| Resultado | Conclusión |
|---|---|
| Más entre los separados | La separación tiene memoria: dura más de lo que daría el azar |
| Sin diferencia significativa | No hay indicios de que dure 100.000 ticks |

**Descriptivo:** cuántos de los 29 siguen separados. Si son menos de la mitad, la separación suele deshacerse aunque haya diferencia.

## Límites conocidos

- Los separados se eligieron por tener un valor alto, así que parte de la bajada será de la propia selección.
- Dos fotos no dicen qué pasó entre medias.

Sin piloto.

## Ejecución

```sh
D=experiments/039-dura-la-separacion
node -e "import('./$D/worlds.ts').then(({ chosenWorlds: c }) => console.log(Object.values(c()).flat().join('\n')))" \
  | xargs -P 4 -L 1 node --max-old-space-size=256 $D/run.ts
node $D/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`. Se paró una vez por falta de memoria y se reanudó. Los 58 mundos coincidieron con los guardados al llegar al tick 100.000.

| | Separados en el 100.000 | Sin separar |
|---|---|---|
| Ventaja ≥ 0,3 en el 200.000 | 15 de 29 | 2 de 29 |
| Ventaja mediana, tick 100.000 | 0,57 | 0,04 |
| Ventaja mediana, tick 200.000 | 0,37 | 0,01 |

**Principal:** Fisher, p = 0,0003. En los 15 y en los 2, cada grupo gana además en su casa.

## Conclusión

**Predicción cumplida: la separación tiene memoria.** Un mundo separado sigue estándolo 100.000 ticks después mucho más a menudo que uno que no lo estaba.

Pero no es definitiva. En 14 de 29 la ventaja baja del corte, y en varios desaparece del todo (36052 pasa de 0,93 a -0,01). También hay mundos que se separan tarde (35044 pasa de -0,11 a 0,90). Es un estado que dura, se pierde y a veces aparece más tarde.

Parte de la bajada se debe a haber elegido los mundos por su valor alto. No se sabe qué hace que unos aguanten y otros no.
