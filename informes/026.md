# 026: ¿Cuánto cuesta llevar el reflejo?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 022 comparé el reflejo con una copia que paga lo mismo y no huye. Falta la comparación que importa a la evolución: ¿gana un ladrón con reflejo a uno corriente, sin él? Y si pierde, ¿por qué?

## Diseño

Cuatro programas (`programs.ts`). Todos comen, ven y atacan igual:

| Programa | Instrucciones | Qué es |
|---|---|---|
| `armed` | 15 | El ladrón corriente del 015 |
| `padded` | 26 | `armed` con 11 instrucciones al final que nunca se ejecutan |
| `skittish` | 26 | El reflejo del 022 |
| `brisk` | 26 | `skittish` sin actualizar la memoria tras reproducirse: también se aparta después de cada parto |

La longitud importa porque reproducirse cuesta 10 de energía más 1 por instrucción.

En cada mundo compiten dos programas, 50 fundadores de cada uno, sin mutaciones, 5.000 ticks. Medida: qué programa tiene más descendientes vivos. 60 semillas nuevas (26001 a 26060); en las pares se intercambia quién ocupa los puestos pares.

## Criterio

Cinco contrastes con mordisco normal, binomial bilateral por semillas, umbral p < 0,01 cada uno:

| | Contraste | Predicción |
|---|---|---|
| 1 | `skittish` contra `armed` | Pierde |
| 2 | `padded` contra `armed` | Pierde: basta la longitud |
| 3 | `skittish` contra `padded` | Ninguna |
| 4 | `brisk` contra `padded` | Gana |
| 5 | `brisk` contra `armed` | Pierde |

**Validez:** `padded` contra `padded` no se desvía del 50 % (p ≥ 0,01).

| Resultado | Conclusión |
|---|---|
| Se cumplen 1 y 2 | Llevar el reflejo no compensa, y la longitud basta para explicarlo |
| Se cumple 1 y falla 2 | No compensa, por algo distinto de la longitud |
| Falla 1 | No se puede decir que llevarlo salga perdiendo |

**Descriptivo:** los mismos contrastes con mordisco 1, para ver el coste sin robo.

## Límites conocidos

- Programas escritos a mano. Un reflejo más corto podría compensar.
- El coste por longitud es una regla de este mundo.
- 5.000 ticks y 50 % de cada uno al empezar: no es una mutación rara que intenta abrirse paso.

## Piloto

Con 6 u 8 semillas: `skittish` perdió contra `armed` en 6 de 6, `padded` contra `armed` en 8 de 8, y `brisk` ganó a `padded` en 8 de 8 y perdió contra `armed` en 6 de 6. `skittish` contra `padded` quedó en 1 de 8. Se anuló también cada una de las 11 instrucciones del reflejo: ninguna variante ganó a `armed`.

## Ejecución

```sh
seq 26001 26060 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/026-precio-del-reflejo/run.ts
node experiments/026-precio-del-reflejo/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22, en 3 minutos. Datos en `results.json`.

**Validez:** se cumple. `padded` contra `padded`: 31 de 60, p = 0,90.

| Contraste | Gana el primero, con robo | p | Con mordisco 1 |
|---|---|---|---|
| `skittish` contra `armed` | 0 de 60 | 2e-18 | 0 de 60 |
| `padded` contra `armed` | 0 de 60 | 2e-18 | 0 de 60 |
| `skittish` contra `padded` | 43 de 60 | 0,001 | 27 de 60 |
| `brisk` contra `padded` | 60 de 60 | 2e-18 | 55 de 60 |
| `brisk` contra `armed` | 0 de 60 | 2e-18 | 0 de 60 |

## Conclusión

**Se cumplen las cuatro predicciones: llevar el reflejo no compensa, y la longitud basta para explicarlo.** Once instrucciones que nunca se ejecutan ya condenan a un programa.

- A igual longitud, el reflejo sí es una defensa: gana con robo y no se distingue sin él. El beneficio existe, pero es menor que el precio.
- `brisk` gana también sin robo, así que buena parte de su ventaja no es defensa. Apartarse de la cría recién nacida parece útil por sí mismo.

Esto da una explicación al 023: **que la evolución no encontrara este reflejo es lo esperable, porque en este mundo lo eliminaría.** No descarta que uno más corto compense.
