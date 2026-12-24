# 017: ¿Se defienden las víctimas? Con la medida corregida

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

El 016 parecía mostrar que las poblaciones que evolucionan entre ladrones resisten más, pero la medida contaba como resistentes a poblaciones estancadas. ¿Se mantiene el efecto cuando se descartan de antemano?

## Diseño

Como el 016 (fundador `armed`, 100.000 ticks con `bite` normal o con `bite = 1`, después sin ataque contra los ladrones de 2030), con estos cambios:

- **140 parejas nuevas** (17001 a 17140). Los datos del 015 y el 016 no entran.
- **Pareja evaluable:** con ladrones desarmados, las dos poblaciones conservan de media al menos 800 residentes. Es una condición sobre el control, que no mira el efecto de los ladrones armados. El umbral se eligió con los datos del 016.
- Solo los ladrones de 2030. Los de 2017 apenas hacen daño.

En el 016 eran evaluables 45 de 60, así que se esperan unas 105. Si resiste más el 64 % de las de pasado de robo, como allí, la potencia es de alrededor del 80 %.

## Medida y criterio

**Validez:** al menos 80 parejas evaluables, y robo acumulado ≥ 5 % en al menos la mitad de sus mundos con robo. Si no, no es interpretable.

**Principal:** en cuántas parejas evaluables resiste más la población con pasado de robo. Resistencia = residentes con ladrones armados entre residentes con ladrones desarmados, media de 6 semillas. Binomial bilateral, umbral p < 0,05. **Predigo** que la mayoría.

| Resultado | Conclusión |
|---|---|
| Mayoría, p < 0,05 | Las víctimas desarrollan defensas |
| Minoría, p < 0,05 | Refutada |
| Sin diferencia significativa | No concluyente. Tras tres intentos, el efecto, si existe, es pequeño, y se deja de perseguir |

**Secundarias, descriptivas:** residentes que quedan sin dividir, en las 140 parejas; cuántas poblaciones se estancan en cada lado; y cuántas conservan menos del 20 %.

## Límites conocidos

- Descartar las estancadas elimina más poblaciones con pasado de robo. Si las que quedan son las más sanas de ese lado, la comparación podría favorecerlas. El análisis sin dividir, que las incluye a todas, sirve de contraste.
- Un solo linaje de ladrones.

## Ejecución

Sin piloto: el método es el del 016.

```sh
seq 17001 17140 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/017-defensas-sin-estancadas/run.ts
node experiments/017-defensas-sin-estancadas/analyze.ts
```

## Desviación, fijada antes de analizar

En 3 de las 140 parejas (17038, 17047 y 17054), alguna población se extingue sin ladrones durante el asentamiento, y el programa se detenía. El prerregistro no lo preveía. Regla, decidida sin haber visto ningún resultado: esa prueba cuenta como 0 residentes, y una población que se extingue sola en alguna prueba no es viable, así que su pareja no es evaluable. Sigue contando en las medidas secundarias de las 140.

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

- **Validez:** se cumple. 102 parejas evaluables (se pedían 80), 73 de ellas con robo acumulado ≥ 5 %.
- **Principal:** resiste más la población con pasado de robo en 57 de 102, p = 0,28. Resistencia mediana de 0,49 frente a 0,35.
- **Residentes que quedan, 140 parejas:** 76 de 140, p = 0,35.
- **Estancadas:** 15 con pasado de robo y 24 sin él, al revés que en el 016.
- **Conservan menos del 20 %, entre las evaluables:** 28 y 34.

## Conclusión

**Predicción no cumplida: no concluyente.** Con la medida corregida y más parejas, no se confirma que evolucionar entre ladrones haga más resistentes a las víctimas. Lo que parecía un efecto en el 015 y el 016 era más débil de lo que creí, y en parte venía de la medida.

No demuestra que el efecto sea cero: la dirección es la misma las tres veces. Pero, si existe, es pequeño, y según lo prerregistrado se deja de perseguir.
