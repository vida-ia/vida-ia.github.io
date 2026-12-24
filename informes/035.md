# 035: ¿Se mantiene la especialización con paso libre?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar. Spec: `docs/superpowers/specs/2026-12-22-zonas-design.md`.

## Pregunta

Criadas aparte, las poblaciones de migajas y de banquetes se adaptan cada una a lo suyo (034). Si las dos zonas están en un mismo mundo y se puede pasar de una a otra, ¿aparece esa diferencia entre los que viven a cada lado?

## Diseño

- **Mundos:** 128 × 128, migajas al oeste y banquetes al este, máximo de 1.000 por celda, ancestro, reglas de `baseline` y mutaciones, 100.000 ticks. 80 semillas (35001 a 35080).
- **Control:** las mismas 80 semillas con migajas en las dos franjas. "Zona" es ahí solo una etiqueta.
- **Medida:** el trasplante del 034, entre 50 vivos de la franja oeste y 50 de la este, 6 repeticiones por ambiente.
- **Cruce:** en los últimos 20.000 ticks, proporción de crías que nacen en una zona distinta de aquella en la que nació su madre.

## Criterio

**Validez:** al menos 60 mundos medibles de cada tipo.

**Principal:** ventaja local en los mundos con dos zonas frente a los de control. Superioridad con prueba de permutación bilateral, 10.000 rondas, p < 0,05. **Predigo** que no habrá diferencia significativa: el cruce lo iguala.

| Resultado | Conclusión |
|---|---|
| Mayor que en el control | La especialización aguanta, al menos en parte, con paso libre |
| Sin diferencia significativa | No hay indicios de especialización con paso libre |
| Menor que en el control | No lo sé explicar; se revisa la medida |

**Secundaria:** correlación de Spearman entre cruce y ventaja local en los mundos con dos zonas, por permutación, p < 0,05. **Predigo** que será negativa: donde más se cruza, menos diferencia.

**Descriptivo:** la ventaja mediana junto a la del 034. No es una comparación limpia, porque aquí el mundo es el doble de grande.

## Límites conocidos

- Con 80 mundos por grupo se detecta, unas cuatro de cada cinco veces, una superioridad de alrededor de 0,63. Una diferencia menor puede pasar desapercibida.
- Se compara a quien vive a cada lado al final. Si hay dos linajes mezclados por todo el mundo, este ensayo no los ve.
- Que no haya diferencia no dice si todos son generalistas o si un tipo ocupa las dos zonas.
- El cruce no se manipula: su relación con la ventaja puede tener otra causa.

## Piloto

Con 12 mundos de cada tipo (35901 a 35912): ventaja mediana 0,02 con dos zonas y 0,07 en el control; positiva en 8 y en 10. El cruce fue del 5 % al 48 %. Los tres mundos con ventaja mayor de 0,3 cruzaban menos del 10 %. De ahí sale la predicción secundaria.

## Ejecución

```sh
D=experiments/035-zonas-juntas
for i in $(seq 35001 35080); do echo $i feasts; echo $i crumbs; done | xargs -P 4 -L 1 node --max-old-space-size=256 $D/run.ts
node $D/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22, en 29 minutos. Datos en `results.json`.

**Validez:** se cumple. Los 80 mundos de cada tipo son medibles.

| | Dos zonas | Control |
|---|---|---|
| Ventaja local mediana | 0,017 | 0,026 |
| Ventaja positiva | 44 de 80 | 48 de 80 |
| Ventaja ≥ 0,3 (mirado después) | 13 de 80 | 1 de 80 |
| Crías nacidas en otra zona que su madre, mediana | 15 % | 23 % |

- **Principal:** superioridad 0,54 (intervalo del 95 %: 0,46 a 0,63), p = 0,33. Sin diferencia significativa, como predije.
- **Secundaria:** cruce y ventaja, rho = -0,06, p = 0,59. **Predicción fallida:** no se ve que cruzar menos vaya con más ventaja.
- **Por separado (034),** la ventaja mediana era 0,82.

## Conclusión

**No hay indicios de que la especialización sea lo normal con paso libre.** En el mundo típico, quien vive a un lado y quien vive al otro valen lo mismo para los dos ambientes.

**Pista, no resultado:** los mundos con ventaja grande son 13 frente a 1 (Fisher, p = 0,001). La prueba que elegí compara mundos típicos y casi no ve una minoría. Lo vi después de tener los datos y con un corte que solo había mencionado en el piloto, así que hace falta repetirlo: experimento 036.
