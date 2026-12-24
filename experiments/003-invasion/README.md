# 003: ¿Pueden invadir unos pocos ladrones?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

Robar da mucha ventaja cuando los ladrones son la mitad (experimento 002), pero solo surgió con fuerza en 3 de 40 mundos normales. Dos explicaciones:

- **Barrera de frecuencia:** ser ladrón no compensa cuando se es raro.
- **Acceso:** compensa desde el principio, pero la mutación adecuada es difícil de encontrar.

## Método común

Se siembran 100 residentes y se dejan 2.000 ticks para que la población se asiente. Entonces el 5 % de los organismos vivos, al azar, se convierte en invasor: cambia su genoma y se reinician sus registros, sin tocar su energía. Tras 10.000 ticks más, sin mutación, se mide la fracción de descendientes de invasores.

## Parte A: ladrones raros entre sus copias desarmadas

Para cada mundo ladrón (2011, 2030 y 2038), 40 semillas (1 a 40) por condición:

| Condición | Residentes | Invasores |
|---|---|---|
| `rare-armed` | desarmados | originales |
| `neutral` | originales | originales |
| `rare-disarmed` | originales | desarmados |

**Contraste principal:** `rare-armed` contra `neutral`, con la prueba de permutación del 001. `rare-disarmed` contra `neutral` es descriptivo: indica si los desarmados pueden volver.

## Parte B: ladrones raros entre desconocidos

Residentes: los 37 mundos `baseline` del 001 con menos del 5 % de robo. En cada uno se introducen invasores de cada mundo ladrón, armados y desarmados, con las semillas 1 y 2 (se promedian).

**Contraste principal**, para cada mundo ladrón: en cuántos de los 37 mundos llegan más lejos los armados que los desarmados. Prueba binomial bilateral, sin contar empates. El resto del genoma es igual, así que la diferencia se debe a llevar `ATTACK`.

## Criterio

Seis contrastes principales, umbral p < 0,0083.

**Predigo que no hay barrera de frecuencia**: un ladrón raro está rodeado de víctimas que no le roban a él. Espero ventaja de los armados en las dos partes y en los tres mundos.

| Resultado | Conclusión |
|---|---|
| Ventaja en A y en B | Sin barrera al 5 %: apunta a que lo difícil es que surja el ladrón |
| Ventaja en A, no en B | Depende de con quién compitan |
| Desventaja en A | Hay barrera de frecuencia. Predicción refutada |
| Sin diferencia significativa | No concluyente |

"Ventaja" exige al menos 2 de los 3 mundos ladrones, y ninguno significativo en contra.

## Límites conocidos

- Un 5 % son unos 60 organismos, no un mutante solitario. No descarta una barrera por debajo de esa cifra.
- `NOP` no es equivalente a `ATTACK` en coste ni en ritmo; el 002 mostró que en estos mundos eso no explica la ventaja.

## Ejecución

```sh
node experiments/003-invasion/run.ts --list | xargs -P 6 -L 1 node experiments/003-invasion/run.ts
node experiments/003-invasion/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`. Los invasores empiezan con el 5 %.

**Parte A.** Cuota final mediana de los raros, y probabilidad de superar al control neutral:

| Mundo | Neutral | Raros armados | Probabilidad | p | Raros desarmados (descriptivo) |
|---|---|---|---|---|---|
| 2011 | 1,6 % | 84,6 % | 0,72 | 0,0004 | 0,8 % |
| 2030 | 0,05 % | 98,7 % | 1,00 | 0,00001 | 0 %, extinguidos en 40 de 40 |
| 2038 | 2,8 % | 47,9 % | 1,00 | 0,00001 | 0,5 % |

**Parte B.** Invasores en los 37 mundos sin robo destacado:

| Invasores de | Armados: cuota mediana | Desarmados: cuota mediana | Mundos en que llegan más lejos armados | p |
|---|---|---|---|---|
| 2011 | 99,9 % | 99,1 % | 35 de 36 | 10⁻⁹ |
| 2030 | 100 % | 1,3 % | 37 de 37 | 10⁻¹¹ |
| 2038 | 0,8 % | 0,3 % | 31 de 34 | 8 × 10⁻⁷ |

## Conclusión

**Predicción apoyada** en los seis contrastes: no hay barrera de frecuencia al 5 %. Atacar ayuda también cuando se es raro, y los desarmados no consiguen volver.

Ayudar no siempre es ganar. Los tres casos de la parte B son distintos:

- **2030** triunfa por robar: armado se impone, desarmado casi desaparece.
- **2011** triunfa casi igual desarmado. Su genoma ya es muy competitivo sin robar.
- **2038** no logra invadir en la mayoría de los mundos, aunque le va algo mejor armado.

Queda apoyada, no demostrada, la otra explicación: lo difícil es que la mutación aparezca. La prueba directa es el experimento 004.

**Límite:** un 5 % son unos 60 organismos. No dice nada de la suerte de un mutante solitario, que puede perderse por azar aunque tenga ventaja.
