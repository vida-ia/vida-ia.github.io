# 082: ¿Qué conservan?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 081, dos hermanas separadas se seguían entendiendo si cada una se mezclaba en su casa, aunque casi no compartían instrucciones. ¿Qué es lo que conservan?

## Antecedentes

El 081. No he buscado trabajos nuevos para este experimento.

## La sospecha

Mi medida de parecido compara bytes exactos, pero parte de esos bytes no hace nada: dos instrucciones pueden escribirse distinto y hacer lo mismo. Además, trata igual una instrucción decisiva que una que sobra.

Aquí miro dos cosas nuevas:

- **Lo que hace cada instrucción,** no cómo está escrita.
- **Las instrucciones vitales:** las que, cambiadas por una que no hace nada, dejan al programa sin poder criar.

## Diseño

Repito los 100 mundos del 081 (semillas 81001 a 81100) con sus dos versiones, solas y mezclándose en casa. El programa comprueba que quedan los mismos vivos que en el 081 en los tres momentos, y se para si no.

A los 40.000 ticks tomo seis programas fértiles de cada hermana y busco sus instrucciones vitales, quitándolas de una en una.

**La medida** es la parte de vitales conservadas: de las instrucciones vitales de un programa, cuántas hacen lo mismo en el mismo sitio en el de la hermana. Es la media de los 36 pares, en los dos sentidos.

La fertilidad de las crías cruzadas es la que ya medí en el 081.

## Qué he visto antes de lanzar

Los resultados del 081, los doce mundos de su ensayo (81981 a 81992), que no se usan, y un mundo de la lista, el 81001, para comprobar la repetición:

- Un programa típico tiene unas 17 instrucciones y solo 3 o 4 vitales.
- Las vitales conservadas son más mezclándose en casa en los 13 mundos.
- Con un solo padre, los mundos con más vitales conservadas parecen tener crías cruzadas más fértiles.

## Criterio

**Validez:** un mundo cuenta si hay al menos tres programas fértiles en cada hermana. Hacen falta 85.

Dos pruebas principales, bilaterales, umbral p < 0,025 cada una:

1. **¿Conservan más vitales las hermanas que se mezclan en casa?** Binomial sobre los mundos, sin los empates. **Predigo** que sí.
2. **Con un solo padre, ¿son más fértiles las crías cruzadas donde se conservan más vitales?** Correlación de rangos entre mundos, con prueba de permutación. **Predigo** que sí.

**Efecto mínimo que me importa:** en la primera, 70 de cada 100 mundos; la potencia es del 97 % con 100 y del 91 % con 80. En la segunda, una correlación de 0,35; con 100 mundos, del 86 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Conservan las pocas instrucciones que importan, y eso acompaña a que se entiendan |
| Sí | Sin decidir | Las conservan, pero no se ve que explique la fertilidad |
| No | Cualquiera | Lo que conservan es otra cosa |

Si una prueba no sale, quedará sin decidir, salvo que la primera pase la de equivalencia (margen de 0,20, p < 0,025).

**Secundarias, sin umbral:** cuántas vitales hay en cada versión, el parecido por lo que hacen y por bytes, y si los bytes predicen la fertilidad tan bien como las vitales.

## Límites conocidos

- Quitar las instrucciones de una en una no ve las que se cubren entre sí.
- La segunda prueba es una relación entre mundos, no una causa.
- Solo miro seis programas por hermana, y únicamente fértiles.
- Uso los mismos mundos del 081, así que esto lo explica pero no lo confirma en otros.

## Ejecución

```sh
seq 81001 81100 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/082-que-conservan/run.ts
node experiments/082-que-conservan/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Los 100 mundos repetidos coinciden con los del 081 y todos son válidos.

1. **Las hermanas que se mezclan en casa conservan más vitales:** en 88 de 100 mundos, p = 2e-15. Predicción cumplida.
2. **Con un solo padre, donde se conservan más vitales las crías cruzadas son más fértiles:** correlación de 0,81 (intervalo del 95 %: de 0,73 a 0,87), p = 0,00005. Predicción cumplida.

| Entre hermanas, a los 40.000 ticks (mediana de 100 mundos) | Solas | Mezclándose en casa |
|---|---|---|
| Vitales conservadas en el mismo sitio | 25 % | 77 % |
| Instrucciones que hacen lo mismo en el mismo sitio | 22 % | 50 % |
| Instrucciones con los mismos bytes | 3 % | 8 % |
| Vitales por programa | 4,1 | 4,0 |
| Instrucciones por programa | 18 | 18 |

**Secundarias, sin umbral:**

- **También se ve entre las que se mezclan en casa:** correlación de 0,64.
- **Los bytes también predicen la fertilidad,** pero peor: 0,64 contra 0,81. Mi medida antigua veía algo; lo veía borroso.
- **No es que tengan menos piezas vitales:** en las dos versiones son unas cuatro (54 de 92 mundos).

## Conclusión

**Lo que conservan son unas cuatro instrucciones, las que hacen falta para criar, en el mismo sitio.** El resto del programa cambia.

Mi explicación es esta. La mezcla copia un bloque de un programa en el mismo sitio de otro. Si las piezas vitales están en el mismo lugar en los dos, la cría las recibe todas, venga de quien venga el bloque. Con un solo padre nadie paga por moverlas de sitio. Mezclándose en casa, quien las mueve tiene crías que no funcionan con sus vecinas. Así, cada familia mantiene el orden que heredó, y las dos siguen encajando sin verse.

**Lo que no prueba:**

- La causa. He medido que van juntas, no he movido las piezas a propósito para ver si se rompe.
- Nada en mundos distintos de los del 081.

**Cierro aquí esta serie,** del 077 al 082. Elegir pareja puede separar a dos familias mientras dura la costumbre. Volverse incompatibles es otra cosa: depende de que las piezas vitales cambien de sitio, y mezclarse en casa lo frena.

**Siguiente paso posible:** mover a propósito las piezas vitales de una familia, sin cambiar lo que hace el programa, y ver si deja de entenderse con su hermana. Eso sí probaría la causa.
