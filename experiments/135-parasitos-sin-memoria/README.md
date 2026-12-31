# 135: ¿La familia igualada cae por ser igual o porque ya la conocían?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 134, convertir a una familia grande en copias idénticas la hundía cuando había parásitos. Pero ese cambio hacía dos cosas a la vez: le quitaba variedad y la dejaba en su programa más repetido, que los parásitos quizá ya conocían. ¿Cuál de las dos pesa?

## Diseño

300 mundos nuevos (semillas 135001 a 135300), preparados como en el 134: 65.000 ticks sin parásitos, un programa que empieza siendo uno de cada veinte y ocho partidas con parásitos intermedios (3 crías por víctima). Cuando su familia llega al 20 % del mundo, la misma partida sigue de **cuatro maneras**:

| | Los parásitos la recuerdan | Los parásitos la olvidan |
|---|---|---|
| **Variada** (cada uno con su programa) | como en el 134 | nueva |
| **Igualada** (todos con el más repetido) | como en el 134 | nueva |

**Olvidar** es esto: cada parásito que lleva un programa a 9 instrucciones o menos de alguno de la familia pasa a llevar el de otro habitante del mundo que no es de ella, al azar. No se quita ningún parásito, y desde el tick siguiente pueden volver a aprender.

**La medida:** qué parte del mundo tiene la familia 500 ticks después, en la media de las partidas de cada mundo.

## Qué he visto antes de lanzar

Un prototipo de 8 mundos (135931 a 135938) y **un ensayo de 30** (135901 a 135930), que no se usan. El ensayo se paró una vez por falta de memoria en el ordenador y siguió desde el mundo 12. Cada mundo solo depende de su semilla.

Al llegar al 20 %, **solo un 3 % de los parásitos conoce a la familia** (mediana de 100 partidas). A los 500 ticks:

| Parte del mundo (mediana) | La recuerdan | La olvidan |
|---|---|---|
| Variada | 16 % | 23 % |
| Igualada | **8 %** | **12 %** |
| Mundos en que le va mejor variada | 25 de 28 | **20 de 28** |

Que la olviden ayuda a la familia igualada en 19 de 25 mundos.

## Criterio

**Validez:** hacen falta 240 mundos con alguna partida así. **Control positivo:** repetir el 134. Con los parásitos recordándola, le va mejor variada que igualada en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Pesa la falta de variedad?** Con los parásitos ya olvidadizos, mundos en que le va mejor variada que igualada. **Predigo** que la mayoría.
2. **¿Pesa que la conocieran?** Mundos en que a la familia igualada le va mejor si la olvidan. **Predigo** que la mayoría.

**Potencia:** con 240 mundos decididos, 93 % en cada una si la proporción real es de 62 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Pesan las dos cosas |
| Sí | No se ve | Cae por ser igual |
| No se ve | Sí | Cae sobre todo porque ya la conocían |
| No se ve | No se ve | No sé por qué cae |

**Secundarias, sin umbral:** si ser variada ayuda menos cuando la olvidan, si olvidar ayuda también a la variada, y lo mismo a los 250 y 1.000 ticks.

## Límites conocidos

- **Olvidar tiene un efecto doble:** los parásitos que dejan de conocer a la familia pasan a conocer a sus vecinos. Eso también la favorece. Pasa igual en la variada y en la igualada, así que no afecta a la primera prueba, pero sí a la segunda.
- El olvido dura poco: en cuanto entran en uno, vuelven a aprender. La primera prueba mide sobre todo lo deprisa que reaprenden a una familia igual y a una variada.
- Solo cuentan las familias que llegan al 20 %, como en el 134.
- Sin parásitos, igualarla le venía bien (134). Si aquí le va peor igualada, no es porque el programa elegido sea malo.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 135001 135300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/135-parasitos-sin-memoria/run.ts
node experiments/135-parasitos-sin-memoria/analyze.ts
```

## Resultados

Ejecutado la mañana del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 285 mundos; pedía 240. **Control positivo:** se repite el 134. Con los parásitos recordándola, le va mejor variada en 246 de 278 mundos, p = 5e-42.

1. **¿Pesa la falta de variedad? Sí.** Aunque la olviden, le va mejor variada que igualada en 222 de 278, p = 1e-24. Predicción cumplida.
2. **¿Pesa que la conocieran? Sí.** A la familia igualada le va mejor si la olvidan en 221 de 268, p = 4e-28. Predicción cumplida.

| Parte del mundo a los 500 ticks (mediana) | La recuerdan | La olvidan |
|---|---|---|
| Variada | 19 % | 26 % |
| Igualada | **8 %** | **15 %** |

**Reaprender lleva un rato.** Mundos en que le va mejor variada que igualada:

| Ticks | La recuerdan | La olvidan |
|---|---|---|
| 250 | 209 de 283 | **145 de 283** |
| 500 | 246 de 278 | 222 de 278 |
| 1.000 | 240 de 271 | 234 de 273 |

Si la han olvidado, a los 250 ticks da igual ser copias o no. A los 500 ya se paga.

Al llegar al 20 %, solo un 3 % de los parásitos conocía a la familia.

## Conclusión

**Pesan las dos cosas.** A una familia de copias la hunde que los parásitos ya la conocieran, y también ser igual, porque en cuanto uno aprende a entrar en un miembro puede entrar en todos. El olvido solo le da una tregua corta.

**Unos pocos parásitos bastan.** Que un 3 % la conozca ya cambia mucho su suerte.

**Lo que no prueba:**

- Cuál pesa más. A los 500 ticks no veo que ser variada ayude menos cuando la olvidan (144 de 273), pero no lo planteé como prueba de equivalencia.
- Que todo el efecto del olvido sea por dejar de conocerla. Los parásitos que la olvidan pasan a conocer a sus vecinos, y eso también la favorece.
