# 042: ¿Quién se queda cuando se abre la barrera?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

Al abrir la barrera se pierden 65 de 102 separaciones (041). ¿Una población ocupa los dos lados y la otra desaparece, o quedan descendientes de las dos y se vuelven parecidos?

## Diseño

Se repiten los 180 mundos `opened` del 041, con sus mismas semillas. En el tick 100.000, al abrir, cada criatura queda marcada con el lado en el que vive. Las crías heredan la marca y nada en la simulación la lee. Cada 10.000 ticks se cuenta quién desciende de cada lado.

- **Perdidos:** los 65 separados en el 100.000 que no lo están en el 200.000.
- **Conservados:** los 37 que siguen separados.
- **Nunca separados al abrir:** los 78 restantes, como referencia de cuánto se sustituyen dos poblaciones parecidas.

**Sustitución:** en el tick 200.000, al menos el 90 % de todos los vivos desciende de un mismo lado.

## Criterio

**Validez:** cada mundo repite la ventaja del 041 en el tick 200.000. Si no, el programa se para.

Dos pruebas principales, bilaterales, umbral p < 0,025 cada una:

1. **Sustitución en los perdidos frente a los conservados** (Fisher). **Predigo** que hay más en los perdidos: la separación acaba porque una población echa a la otra.
2. **Qué lado gana,** entre todos los sustituidos de los 102 (binomial contra la mitad). **Sin predicción:** el 038 vio un coste del generalista solo con banquetes, pero no dice quién invadiría a quién.

| Resultado de 1 | Conclusión |
|---|---|
| Más en los perdidos | Perder la separación va con que una población sustituya a la otra |
| Sin diferencia | No hay indicios de que la sustitución explique la pérdida |
| Más en los conservados | Una población ocupa todo y vuelve a separarse |

**Descriptivo:** qué parte de los perdidos termina en sustitución, cuánto tarda y con qué frecuencia ocurre en los nunca separados. Si en estos es parecida, sustituirse es lo normal y no algo propio de los especialistas.

## Límites conocidos

- Ya se sabe qué mundos conservan la separación; lo que no se ha mirado es la descendencia.
- La marca dice dónde vivía cada uno al abrir, no cómo era. Quien acababa de cruzar lleva la marca del lado nuevo.
- Una población puede sustituir a otra también por azar.

Sin piloto.

## Ejecución

```sh
seq 41001 41180 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/042-quien-se-queda/run.ts
node experiments/042-quien-se-queda/analyze.ts
```

## Resultados

Ejecutado el 2026-12-23. Datos en `results.json`. La falta de memoria y una suspensión de dos horas lo interrumpieron; se completaron los mundos que faltaban.

**Validez:** se cumple. Los 180 mundos repiten la ventaja del 041 en el tick 200.000.

| Mundos | Total | Sustituidos | Gana el lado de migajas | Gana el lado de banquetes | Mediana hasta la sustitución |
|---|---|---|---|---|---|
| Perdidos | 65 | 46 (71 %) | 18 | 28 | 40.000 ticks |
| Conservados | 37 | 8 (22 %) | 3 | 5 | 30.000 ticks |
| Nunca separados al abrir | 78 | 50 (64 %) | 35 | 15 | 40.000 ticks |

1. **Sustitución en los perdidos frente a los conservados:** 46 de 65 y 8 de 37, p = 0,000002. Hay más en los perdidos.
2. **Qué lado gana:** migajas 21 y banquetes 33, p = 0,13. No se demuestra que gane uno.

## Conclusión

**Se cumple la predicción.** Perder la separación va con que una población sustituya a la otra. No es la única vía: en 19 de los 65 perdidos quedan descendientes de los dos lados.

**Pero sustituirse es lo normal.** En los mundos que nunca se separaron ocurre casi igual (64 %; frente a los perdidos, p = 0,48, calculado después). Lo particular son los conservados, donde las dos poblaciones resisten. No se puede decir que los especialistas se echen más que otras poblaciones.

**Conservar la separación no exige conservar a las dos:** en 8 de los 37 conservados una población ocupó todo, y aun así los dos lados son distintos en el tick 200.000.

**Límite:** la relación no dice qué causa qué. Que queden las dos estirpes ayuda a que siga habiendo diferencia, así que parte de la relación era de esperar.

**Pista, no prueba:** entre los nunca separados gana más el lado de migajas (35 de 50, p = 0,007). La comparación no estaba prevista y haría falta repetirla con mundos nuevos.
