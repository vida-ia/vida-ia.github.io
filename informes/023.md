# 023: ¿Ha encontrado la evolución el reflejo?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 022, un reflejo escrito a mano (apartarse al perder energía de golpe) sale a cuenta. ¿Lo tienen las poblaciones que evolucionaron 100.000 ticks entre ladrones?

## Diseño

Las 140 parejas del 017 (17001 a 17140): una población evolucionó con robo y la otra sin él, desde el mismo fundador. No se simula nada nuevo de evolución. De cada población se toman 100 genomas repartidos por el fichero, tal como acabaron, con su ataque.

**Ensayo** (`reaction.ts`): cada genoma vive solo, con comida en todas las celdas. Tras 40 turnos se le quitan 30 de energía, lo que quita un mordisco, y se cuentan los turnos que tarda en irse de su celda, hasta 10. Se compara con la misma situación exacta sin quitarle nada. **Reacción** = turnos que se ahorra gracias al mordisco, media de 40 semillas. Reacción de la población = media de sus genomas.

**Referencia:** con 400 semillas, el fundador `skittish` del 022 da 0,45 y su control `frozen`, −0,47.

Una población **reacciona** si su media es ≥ 0,2, cerca de la mitad de `skittish`.

## Criterio

**Validez:** la mediana de los turnos que tardan en irse sin mordisco, en las poblaciones con robo, es ≥ 1,5. Si se fueran siempre al primer turno, no habría margen para reaccionar.

**Principal:** cuántas de las 140 poblaciones con robo reaccionan. **Predigo** que menos de 14 (10 %).

| Resultado | Conclusión |
|---|---|
| Menos de 14 | La evolución no ha encontrado el reflejo en 100.000 ticks, salvo excepciones |
| 14 o más, y más que sin robo (Fisher, p < 0,05) | El robo lo hace aparecer en algunos mundos |
| 14 o más, sin esa diferencia | Reaccionan, pero no por el robo |

**Secundaria:** en cuántas parejas reacciona más la población con robo. Binomial bilateral. Sin predicción.

## Límites conocidos

- El genoma está solo: no se detectaría una reacción que además exija ver a alguien al lado.
- Perder energía puede cambiar la conducta por otros motivos, como dejar de reproducirse. Por eso importa la comparación entre los dos lados.
- El umbral de 0,2 es una elección.

## Piloto

Con 20 parejas del 016 y 60 genomas de cada población: ninguna población con robo pasó de 0,13. Una sin robo dio 0,35, pero solo se pudieron medir 23 de sus genomas.

## Ejecución

```sh
seq 17001 17140 | xargs -P 4 -n 10 node --max-old-space-size=256 experiments/023-reflejo-evolucionado/run.ts
node experiments/023-reflejo-evolucionado/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22, en 16 segundos. Datos en `results.json`.

**Validez:** se cumple. Sin mordisco tardan una mediana de 1,92 turnos en irse.

- **Principal:** reacciona 1 de las 140 poblaciones con robo (17026, con 1,23) y 1 de las 140 sin robo (17123, con 0,50). Fisher, p = 1.
- **Reacción mediana:** 0 en los dos lados.
- **Secundaria:** reacciona más la población con robo en 57 de 117 parejas, p = 0,85. El resto son empates.

## Conclusión

**Predicción cumplida: la evolución no ha encontrado el reflejo en 100.000 ticks.**

**Las dos excepciones, revisadas después, tampoco parecen reflejos.** Sus programas más comunes se reproducen por encima de un umbral de energía, y por debajo comen y se mueven. El mordisco los deja bajo el umbral, y por eso se van. No recuerdan cuánta energía tenían. Es la segunda limitación anotada.

El margen era pequeño: tardando 1,92 turnos, el máximo que podían ahorrar es 0,92.
