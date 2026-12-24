# 007: ¿Cuántos genomas están a una mutación de ser ladrones?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 006, los cuatro ladrones surgieron con una mutación sobre un genoma preparado. En los 36 mundos que nunca los tuvieron, ¿faltaban genomas preparados? ¿Hay menos en los viejos que en los jóvenes, lo que explicaría que dejen de surgir?

## Diseño

De cada uno de los 36 mundos se toma el genoma más común a los 50.000 ticks (joven) y a los 500.000 (viejo). De cada genoma se prueban:

- **todas** las sustituciones de una instrucción por `ATTACK`, conservando sus operandos, y
- 20 inserciones de `ATTACK` al azar.

Cada mutante compite contra su progenitor, 50 contra 50, durante 3.000 ticks y sin mutación. Así no se pierde por azar, como podía ocurrir en el 005.

**Puerta:** mutante que acaba con más del 80 % de la población y, en los últimos 1.000 ticks, el mundo roba al menos el 2 % de la energía. Debe cumplirlo con dos semillas distintas (1 y 2).

**Control positivo:** los genomas justo anteriores al robo en 2017, 2030 y 2038. Se excluye 2011, porque su paso final fue ganar la vista y no el ataque. Si no se encuentran puertas en al menos 2 de los 3, la prueba no es válida.

## Medida y criterio

**Principal:** mundos con al menos una puerta, jóvenes frente a viejos. McNemar exacta sobre los que cambian, umbral p < 0,05.

**Predigo** más mundos con puerta entre los jóvenes.

| Resultado | Conclusión |
|---|---|
| Más en jóvenes, p < 0,05 | La ventana se cierra porque desaparecen las puertas |
| Más en viejos, p < 0,05 | Refutada |
| Sin diferencia significativa | No concluyente |

**Descriptivo:** proporción total de mutantes que son puerta en cada edad, y relación con tener `SENSE_ORG`.

## Límites conocidos

- Un solo genoma por mundo y edad: el más común no representa a toda la población.
- Los genomas viejos pueden ser más largos y ofrecer más sustituciones que probar. Por eso se informa también de la proporción.

## Ejecución

```sh
node experiments/007-puertas/run.ts --list | xargs -P 6 -L 1 node experiments/007-puertas/run.ts
node experiments/007-puertas/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

**Control positivo: válido por la mínima, 2 de 3.** Encuentra la puerta de 2017 y la de 2030. No la de 2038, que era una inserción en un punto concreto y las 20 al azar no dieron con ella. La prueba, por tanto, se deja puertas de inserción sin ver.

| | Jóvenes | Viejos |
|---|---|---|
| Mundos con alguna puerta | 0 de 36 | 3 de 36 |
| Mutantes que son puerta | 0 de 1.384 | 6 de 1.461 |

**Contraste principal: no concluyente** (3 cambios, todos hacia los viejos, p = 0,25). La dirección es la contraria a la prevista.

**Descriptivo:** las 6 puertas están en genomas con `SENSE_ORG` (6 de 819 mutantes en viejos con vista, 0 de 642 en viejos sin ella). Coincide con lo visto en el 006.

## Conclusión

- Los genomas a un paso del robo son raros: 3 de 72. Eso encaja con que haya pocos mundos ladrones.
- No hay ningún indicio de que las puertas se cierren con el tiempo. La explicación de la ventana por falta de acceso acumula dos intentos sin apoyo (005 y 007).
- Antes de proponer otra causa hay que comprobar que la ventana existe. Lo hace el 008.
