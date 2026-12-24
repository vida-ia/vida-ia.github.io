# 036: ¿Se separan dos especialistas en algunos mundos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 035 el mundo típico con dos zonas no muestra especialización, pero en 13 de 80 la ventaja local fue ≥ 0,3, frente a 1 de 80 en el control. Eso se vio después de tener los datos. ¿Se repite con mundos nuevos?

## Diseño

El del 035 sin ningún cambio, con su mismo `run.ts`: 100 semillas nuevas (36001 a 36100), cada una con dos zonas y con migajas en ambos lados.

## Criterio

**Validez:** al menos 80 mundos medibles de cada tipo.

**Principal:** mundos con ventaja local ≥ 0,3, dos zonas frente a control. Fisher bilateral, p < 0,05. **Predigo** que habrá más con dos zonas.

| Resultado | Conclusión |
|---|---|
| Más con dos zonas | En una minoría de mundos se mantienen dos poblaciones distintas pese al paso libre |
| Sin diferencia significativa | La pista del 035 no se confirma y se abandona |

Si en el control salen 2 de 100, harían falta al menos 10 con dos zonas.

**Descriptivo:**

- Mundos con ventaja ≤ -0,3. Si la medida solo fuera más ruidosa con dos zonas, también habría más de estos. En el 035 fueron 0 y 2.
- Mundos con ventaja ≥ 0,3 en los que, además, cada grupo gana en su casa. En el 035 fueron 13 y 1.

## Límites conocidos

- El 0,3 es un corte arbitrario. Se fija aquí, con el valor usado en el 035.
- Es una foto en el tick 100.000: no dice si la separación dura o va y viene.

## Ejecución

```sh
for i in $(seq 36001 36100); do echo $i feasts; echo $i crumbs; done | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/035-zonas-juntas/run.ts
node experiments/036-especialistas-a-veces/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`. El proceso se paró a mitad por falta de memoria y se reanudó; los mundos ya guardados no se repitieron.

**Validez:** se cumple. Los 100 mundos de cada tipo son medibles.

| Mundos con ventaja local | Dos zonas | Control | p |
|---|---|---|---|
| ≥ 0,3 (principal) | 16 de 100 | 3 de 100 | 0,003 |
| ≤ -0,3 | 1 de 100 | 2 de 100 | 1 |
| ≥ 0,3 y cada grupo gana en su casa | 16 de 100 | 2 de 100 | 0,0008 |

## Conclusión

**Predicción cumplida: la pista del 035 se confirma.** En torno a uno de cada seis mundos con dos zonas mantiene dos poblaciones distintas, cada una mejor en su lado, aunque nada impida cruzar. No es ruido de la medida, porque no hay más mundos con la ventaja al revés.

En los demás mundos no se separan. No se sabe aún si la separación dura ni qué la decide.
