# 001: Si la energía escasea, ¿aparecen más ladrones?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Condiciones

| Condición | Mundo | Paquetes por tick | Energía por celda | Energía total |
|---|---|---|---|---|
| `baseline` | 128 × 128 | 400 | normal | normal |
| `scarce` | 128 × 128 | 200 | mitad | mitad |
| `small` | 128 × 64 | 200 | normal | mitad |

`small` existe porque reducir la energía también reduce la población, y con ella las mutaciones. `scarce` y `small` mantienen poblaciones parecidas; se diferencian en lo escasa que es la energía en cada celda.

Lo demás es igual a `baseline.json`. En las tres condiciones se reparten 10 unidades de comida por celda antes de sembrar 100 ancestros.

**Por qué ese reparto:** sin él, 37 de 100 mundos `scarce` se extinguían durante la colonización y muchos supervivientes descendían de un solo organismo. Con él se extinguen 0 de 100 en cada condición. Se probó sin mutación, por lo que no revela nada sobre robos.

## Medida

- **Principal:** fracción robada = `robada / (comida + robada)` entre los ticks 80.000 y 100.000. Un valor por mundo.
- **Muestra:** 40 mundos por condición. Semillas 2001-2040 (`baseline`), 3001-3040 (`scarce`) y 4001-4040 (`small`).
- **Comparación:** probabilidad de que un mundo de una condición tenga más robo que uno de la otra (0,5 = iguales). Se usa el rango y no la media porque en la aceptación la fracción fue del 0,004 % al 14 %.
- **Prueba:** permutación bilateral con 100.000 repeticiones, e intervalo por bootstrap.
- **Potencia aproximada:** 80 % para detectar una probabilidad de 0,70 o de 0,30. Efectos menores pueden pasar inadvertidos.

## Contrastes

Dos, cada uno con umbral p < 0,025:

1. `scarce` contra `baseline`: responde a la pregunta.
2. `scarce` contra `small`: separa la escasez por celda del efecto de tener menos población.

`small` contra `baseline` se informa solo como descripción.

## Hipótesis

**Predigo que con escasez habrá MENOS robo**, no más. Robar exige tener un vecino, y con la mitad de energía hay la mitad de organismos en el mismo espacio. Además, cada robo desperdicia la mitad de lo que quita.

| Resultado del contraste 1 | Conclusión |
|---|---|
| p < 0,025 y probabilidad < 0,5 | Predicción apoyada |
| p < 0,025 y probabilidad > 0,5 | Predicción refutada: la escasez favorece el robo |
| p ≥ 0,025 | No concluyente. No equivale a "no hay efecto" |

La explicación por densidad solo se sostiene si el contraste 2 va en la misma dirección con p < 0,025.

## Reglas

- Un mundo extinguido antes del tick 100.000 se excluye y se informa. Si pasa en más de 4 de los 40 de una condición, el experimento no es concluyente.
- No se añaden semillas ni se cambia la medida después de ver los datos. Lo que se mire aparte se etiqueta como exploratorio.

## Ejecución

```sh
for s in $(seq 40); do echo "baseline $((2000+s))"; echo "scarce $((3000+s))"; echo "small $((4000+s))"; done \
  | xargs -P 6 -L 1 node experiments/001-escasez/run.ts
node experiments/001-escasez/analyze.ts
```

Se puede interrumpir: al relanzarlo, omite los mundos ya terminados.

## Resultados

Ejecutado el 2026-12-21. Los 120 mundos llegaron al final, sin extinciones. Datos en `results.json`.

| Condición | Población mediana | Robo mediano | Mínimo a máximo |
|---|---|---|---|
| `baseline` | 1.230 | 0,30 % | 0,001 % a 12,3 % |
| `scarce` | 624 | 0,06 % | 0,001 % a 2,0 % |
| `small` | 611 | 0,38 % | 0,003 % a 1,5 % |

| Contraste | Probabilidad de más robo | Intervalo 95 % | p |
|---|---|---|---|
| `scarce` contra `baseline` | 0,27 | 0,17 a 0,40 | 0,0004 |
| `scarce` contra `small` | 0,23 | 0,13 a 0,34 | 0,00003 |
| `small` contra `baseline` (descriptivo) | 0,56 | 0,43 a 0,68 | 0,37 |

## Conclusión

**Predicción apoyada:** con escasez hay menos robo. El segundo contraste va en la misma dirección, así que no se explica solo por tener menos población: importa la energía por celda. Es coherente con que falten vecinos, pero el experimento no mide los encuentros directamente.

## Límites

- El robo es casi siempre residual. El resultado habla de **cuánto** se roba, no demuestra que cambie la frecuencia con que evolucionan ladrones especializados.
- Solo hay una intensidad de escasez y un ancestro.

## Exploratorio, no prerregistrado

Con `explore.ts`, sobre las poblaciones finales:

- Solo 3 de los 120 mundos superan el 5 % de robo, los tres de `baseline` (2011, 2030 y 2038). Son demasiado pocos para comparar condiciones.
- En esos tres, entre el 72 % y el 100 % de los organismos llevan `ATTACK`. No son unos pocos parásitos: es casi toda la población.
- Llevar la instrucción no implica usarla: hay 6 mundos `scarce` con mayoría de portadores y poco robo.

Queda abierto si robar da ventaja o es un lastre. Lo aborda el experimento 002.
