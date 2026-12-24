# 040: ¿Es el cruce lo que impide que se separen?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar. Spec: ampliación de `docs/superpowers/specs/2026-12-22-zonas-design.md`.

## Pregunta

Con paso libre, 29 de 180 mundos con dos zonas se separan en dos poblaciones especializadas (035 y 036). En el 035, cruzar menos no iba con más ventaja, pero ahí el cruce era el que cada mundo tenía. Si se reduce a propósito, ¿se separan más?

## Diseño

El del 035, con una barrera: al pasar de una zona a otra, el movimiento o el nacimiento sale adelante solo a veces. Atacar a través de la frontera sigue permitido.

- **Dos niveles:** pasa 1 de cada 10 intentos (0,1) y 1 de cada 100 (0,01).
- **Cada nivel, con dos comidas:** migajas y banquetes, y migajas en ambos lados.
- **50 semillas nuevas** (40001 a 40050) en cada uno de los cuatro grupos.
- **Paso libre:** los 180 mundos de cada tipo del 035 y el 036, ya medidos. No son simultáneos, pero la simulación es determinista y sin barrera no ha cambiado.

**Por qué hace falta el control en cada nivel:** dos poblaciones aisladas divergen también por azar. En el 034, 9 de 40 parejas criadas ambas con migajas parecían especialistas.

## Criterio

**Separado:** ventaja local ≥ 0,3, como en el 036.

**Validez:** en cada nivel, el cruce mediano con dos comidas es menor que con paso libre. Al menos 40 mundos medibles por grupo.

**Principal,** por nivel. Para decir que ese nivel favorece la especialización deben cumplirse las dos (Fisher bilateral, p < 0,025 cada una):

- **a.** Hay más mundos separados con dos comidas que con paso libre.
- **b.** Hay más mundos separados con dos comidas que con migajas en ambos lados y la misma barrera.

**Predigo** que se cumplen en los dos niveles, con más mundos separados en 0,01 que en 0,1.

| Resultado | Conclusión |
|---|---|
| Se cumplen a y b | Con ese nivel, menos cruce trae más especialización |
| Solo a | Se separan más, pero no se distingue de divergir por azar |
| No se cumple a | No hay indicios de que el cruce sea lo que lo impide a ese nivel |

**Descriptivo:** mundos con ventaja ≤ -0,3, que miden cuánto se diverge sin adaptarse al lugar.

## Límites conocidos

- La barrera hace fallar el paso y se cobra igual, así que vivir junto a la frontera sale algo más caro.
- Es una foto en el tick 100.000.

Sin piloto.

## Ejecución

```sh
for i in $(seq 40001 40050); do for c in 0.1 0.01; do for e in feasts crumbs; do echo $i $e $c; done; done; done \
  | xargs -P 3 -L 1 node --max-old-space-size=256 experiments/035-zonas-juntas/run.ts
node experiments/040-barrera/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`. Se paró una vez por falta de memoria y se reanudó.

**Validez:** se cumple. Los 200 mundos son medibles y el cruce mediano con dos comidas baja del 13 % al 7,5 % (nivel 0,1) y al 2,3 % (nivel 0,01).

| Mundos separados | Dos comidas | Migajas en ambos lados | a: contra paso libre | b: contra migajas |
|---|---|---|---|---|
| Paso libre | 29 de 180 (16 %) | 4 de 180 (2 %) | | |
| Pasa 1 de cada 10 | 12 de 50 (24 %) | 3 de 50 (6 %) | p = 0,21 | p = 0,023 |
| Pasa 1 de cada 100 | 23 de 50 (46 %) | 4 de 50 (8 %) | p = 0,00003 | p = 0,00003 |

Con dos comidas y barrera, ningún mundo tiene ventaja ≤ -0,3.

## Conclusión

**La predicción se cumple en el nivel más cerrado y no en el otro.** Dejando pasar 1 de cada 100 intentos, casi la mitad de los mundos se separa, y no es divergencia por azar. Con 1 de cada 10 no se demuestra que se separen más que con paso libre.

El cruce es, por tanto, parte de lo que impide la separación. No es todo: incluso con la barrera más cerrada, más de la mitad de los mundos no llega al corte en 100.000 ticks.
