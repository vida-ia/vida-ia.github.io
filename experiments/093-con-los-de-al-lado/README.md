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
