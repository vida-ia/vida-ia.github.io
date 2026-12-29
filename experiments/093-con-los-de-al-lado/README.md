# 093: ¿Y si se mezclan con el de al lado?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

El 092 encontró que las mejoras rápidas aguantan la mezcla y las lentas no, y lo expliqué como una carrera: hay que hacerse común antes de que la mezcla rompa la mejora. Pero era una correlación. Aquí toco una sola cosa, con la misma mejora y la misma cantidad de mezcla: **quién es la pareja**. Las crías nacen al lado de su madre, así que el vivo más cercano suele ser familia. Si la explicación es buena, mezclarse con el más cercano debería salvar mejoras que mezclarse con cualquiera deshace.

## Antecedentes

- El 086, el 087 y el 092.
- El 053 y el 054: mezclarse con vecinos salía casi gratis y con cualquiera hundía a la población. Pero allí el vecino era el de una casilla contigua, casi siempre vacía, y entonces no había mezcla. Se mezclaban mucho menos, y el 091 ya mostró que eso basta. Aquí siempre hay pareja en los dos casos.
- Que vivir entre parientes protege combinaciones de genes es una idea conocida en biología. No he buscado trabajos nuevos.

## Diseño

240 mundos nuevos (semillas 93001 a 93240), con la preparación del 092. Suelto 60 copias de la mejora, repartidas al azar, entre 1.140 antiguos, 10.000 ticks sin mutación. Tres casos:

- **Un solo padre.**
- **Con cualquiera:** cada cría se mezcla con un vivo al azar.
- **Con el más cercano:** cada cría se mezcla con el vivo que está a menos pasos, al azar si hay varios.

Una mejora está **deshecha** si la población que deja la mezcla se queda con el 25 % de los descendientes o menos contra la que deja un solo padre.

**La compañía:** en los primeros 500 ticks, de cada cien crías mezcladas que tienen las copias exactas de la mejora, cuántas tienen por pareja a otra copia exacta.

La opción de mezclarse con el más cercano es nueva en el simulador, está apagada por defecto y tiene su test.

## Qué he visto antes de lanzar

Veinte mundos de ensayo (93901 a 93920), que no se usan. Sirven 19:

- Deshecha en 11 con cualquiera y en 8 con el más cercano. Tres se salvan solo con el más cercano, y ninguna solo con cualquiera.
- La compañía sube mucho con el más cercano en unos mundos y casi nada en otros. Hay mundos con mucha compañía donde la mejora se deshace igual.

## Criterio

**Validez:** la del 092. Un mundo cuenta si, con un solo padre, lo que queda gana a la antigua por 9 a 1 y al menos la mitad son copias exactas de la mejora, y si terminan los duelos. Hacen falta 170.

Dos pruebas principales, bilaterales, umbral p < 0,025 cada una:

1. **¿Salva?** Mundos en que la mejora se deshace solo con cualquiera, contra mundos en que se deshace solo con el más cercano. Binomial. **Predigo** más de los primeros.
2. **¿Es por la compañía?** Entre los mundos en que cualquiera la deshace, comparo la compañía que tuvo con el más cercano en los que se salvan y en los que no. Por permutación. **Predigo** más compañía en los que se salvan.

**Potencia,** con 200 mundos. La primera: 99 % si se salvan 16 de cada 100 y se pierden 3; 85 % si son 12 y 3. La segunda es más floja: 87 % si el que se salva tiene más compañía el 70 % de las veces, pero solo 60 % si es el 65 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Encaja con la carrera: tener parejas que ya llevan la mejora la protege |
| Sí | No | Mezclarse cerca protege, pero no sé si por la compañía |
| No | Cualquiera | Tener familia cerca no basta, y la explicación del 092 pierde fuerza |

Si una prueba no sale, quedará sin decidir.

**Secundarias, sin umbral:** cuántas se deshacen, cuántas veces la mezcla supera a la mejora y cuántos empates hay en cada caso.

## Límites conocidos

- La segunda prueba vuelve a ser una correlación: una mejora rápida tiene antes más compañía. La que cambia algo a propósito es la primera.
- Mezclarse cerca también evita cruzarse con los antiguos de otras zonas, que son distintos entre sí. No separo eso.

## Ejecución

```sh
seq 93001 93240 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/093-con-los-de-al-lado/run.ts
node experiments/093-con-los-de-al-lado/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Cuentan 190 mundos; pedía 170.

1. **¿Salva? Sí.** La mejora se deshace solo con cualquiera en 45 mundos, y solo con el más cercano en 11, p = 5e-6. Predicción cumplida.
2. **¿Es por la compañía?** Entre los 103 mundos en que cualquiera la deshace, el más cercano salva 45. Un mundo salvado tuvo más compañía que uno perdido el 85 % de las veces, p = 0,0001. Predicción cumplida.

| De 190 mundos | Con cualquiera | Con el más cercano |
|---|---|---|
| Deshecha | 103 | 69 |
| Empate exacto | 42 | 65 |
| La mezcla supera a la mejora | 6 | 12 |
| Compañía al principio (mediana) | 6 % | 52 % |

**Mirado después,** los 103 mundos en que cualquiera la deshace, por cuartos de compañía con el más cercano:

| Compañía | Mundos | Salvadas |
|---|---|---|
| Hasta el 4 % | 26 | 4 |
| Del 4 al 12 % | 26 | 4 |
| Del 14 al 66 % | 26 | 14 |
| Del 67 al 92 % | 25 | 23 |

## Conclusión

**Mezclarse con el de al lado protege las mejoras.** La mejora es la misma y se mezclan todas las crías en los dos casos; solo cambia quién es la pareja. Refuerza la explicación del 092: lo que importa es que las parejas ya lleven la mejora. Extenderse deprisa es una forma de conseguirlo, y vivir en familia es otra.

**No salva a todas.** Con el más cercano se deshacen todavía 69 de 190. Muchas nunca llegan a juntar familia: sus copias se quedan rodeadas de antiguos.

**Lo que no prueba:**

- Que la compañía sea la causa de cada salvación. La primera prueba cambia la pareja a propósito; la segunda es una correlación, y una mejora rápida junta compañía antes.
- Que mezclarse cerca salga a cuenta. La mezcla supera a la mejora en 12 mundos y la deshace en 69.

**Siguiente paso posible:** repetir el 088, con mutación y un cambio de comida, para ver si mezclarse con el más cercano deja de perder contra un solo padre.
