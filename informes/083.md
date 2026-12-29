# 083: Mover las piezas

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 082, dos familias hermanas se entendían mejor cuanto más coincidían en el sitio de sus instrucciones vitales, las que hacen falta para criar. ¿Es esa la causa? Si muevo esas instrucciones a propósito, ¿dejan de entenderse? ¿Y si las hago coincidir?

## Antecedentes

El 081 y el 082. No he buscado trabajos nuevos para este experimento.

## La idea

Un programa es un círculo: al acabar vuelve a empezar, y sus saltos cuentan pasos desde donde están. Así que se puede **girar**: todas las instrucciones cambian de sitio, pero siguen el mismo orden y hacen lo mismo. Solo cambia por cuál empieza al nacer.

Eso permite cambiar el sitio de las piezas sin cambiar lo que hace el programa.

## Diseño

120 mundos nuevos (semillas 83001 a 83120), con la misma historia del 081: 25.000 ticks de pasado común y dos hermanas separadas durante 40.000. Dos versiones: cada una se mezcla en su casa, o cada cría tiene un solo padre.

De cada hermana tomo hasta doce programas fértiles. Los de la segunda los reescribo de estas formas, y todos siguen siendo capaces de criar:

- **Intacto.**
- **Girado:** un giro al azar en el que ningún sitio vital conserva lo que hacía.
- **Resto desordenado:** las vitales se quedan en su sitio y todas las demás se barajan entre sí.
- **Encajado:** el giro que más hace coincidir las vitales de los dos programas de cada pareja. Puede ser no girar.

Cruzo 300 parejas con cada forma, siempre las mismas parejas y los mismos bloques, y miro qué parte de las crías puede criar.

## Qué he visto antes de lanzar

Cinco mundos de ensayo (83981 a 83985), que no se usan:

- Mezclándose en casa, las crías cruzadas fértiles bajan de entre el 59 % y el 100 % a entre el 38 % y el 65 % al girar. Con el resto desordenado quedan entre el 61 % y el 88 %.
- Con un solo padre, encajar las sube en tres de cuatro mundos (de 33 % a 62 % en uno, de 70 % a 96 % en otro) y empata en el cuarto.

Llego, por tanto, con una idea bastante clara de lo que va a salir.

## Criterio

**Validez:** un mundo cuenta en una versión si hay al menos tres programas fértiles en la primera hermana y tres de la segunda que se puedan reescribir de las dos formas. Hacen falta 85 mundos en cada versión.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una. Además pido un tamaño mínimo en la mediana de los mundos válidos, con los empates dentro:

1. **Romper, mezclándose en casa.** ¿Son menos fértiles las crías cruzadas al mover las vitales que al desordenar todo lo demás? **Predigo** que sí, con al menos 20 puntos de diferencia.
2. **Reparar, con un solo padre.** ¿Son más fértiles las crías cruzadas al encajar las vitales que con los programas intactos? **Predigo** que sí, con al menos 10 puntos de diferencia.

**Potencia,** si ocurre en 70 de cada 100 mundos: 92 % con 85 mundos y 88 % con 70, por si hay empates en la segunda.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | El sitio de las vitales es causa de que se entiendan: moverlas lo rompe y encajarlas lo repara |
| Sí | No | Moverlas rompe, pero la separación natural tiene además otra causa |
| No | Sí | Importa el sitio del programa entero, no el de las vitales en particular |
| No | No | La relación del 082 no era la causa |

Una prueba significativa pero por debajo del tamaño mínimo cuenta como predicción fallada en el tamaño. Si no es significativa, quedará sin decidir, salvo que pase la de equivalencia (margen de 0,20, p < 0,025).

**Secundarias, sin umbral:** intacto contra cada cambio, cada programa cruzado con su propia copia girada o desordenada, y la reparación solo donde menos del 80 % de las crías intactas son fértiles.

## Límites conocidos

- Girar mueve todas las instrucciones, no solo las vitales. Por eso lo comparo con desordenar todas las demás, que sin embargo cambia algunos sitios menos.
- Desordenar el resto sí puede cambiar lo que hace el programa. Solo exijo que siga criando.
- La mezcla copia bloques en el mismo sitio, así que el resultado vale para este tipo de mezcla.
- Quitar las instrucciones de una en una no ve las que se cubren entre sí.

## Ejecución

```sh
seq 83001 83120 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/083-mover-las-piezas/run.ts
node experiments/083-mover-las-piezas/analyze.ts
```

## Resultados

Ejecutado la mañana del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Cuentan 120 mundos mezclándose en casa y 119 con un solo padre.

1. **Romper: sí.** Mover las vitales deja menos crías cruzadas fértiles que desordenar todo lo demás en 119 de 120 mundos, p = 2e-34. La diferencia mediana es de 33 puntos; pedía 20. Predicción cumplida.
2. **Reparar: sí, pero mucho menos de lo que dije.** Encajar las vitales mejora en 70 de los 75 mundos en que cambia algo, p = 1e-15. Pero en 44 de 119 no cambia nada, y la mejora mediana es de 3 puntos; pedía 10. **Predicción fallada en el tamaño.**

| Crías cruzadas fértiles (mediana de los mundos) | Mezclándose en casa | Un solo padre |
|---|---|---|
| Intacto | 96 % | 65 % |
| Girado: todas las vitales cambian de sitio | 50 % | 45 % |
| Resto desordenado: las vitales no se mueven | 84 % | 66 % |
| Encajado: el mejor giro | 97 % | 78 % |

La mejora mediana no es la resta de las medianas de la tabla, porque se calcula mundo a mundo.

**Secundarias, sin umbral:**

- **Un programa no se entiende ni consigo mismo si lo giro.** Cruzado con su copia exacta, cría el 100 %; con su copia girada, el 51 %, aunque las dos hacen lo mismo. Con el resto desordenado, el 91 %.
- **Desordenar el resto también hace daño,** aunque poco: 8 puntos, en 109 de 119 mundos.
- **Donde ya se entendían mal** (menos del 80 %), la reparación mediana sube solo a 6 puntos.

**Mirado después, sin prerregistrar:** la reparación depende de cuánto se consigue encajar. En 46 mundos girar no hizo coincidir más vitales, y no se ganó nada. En los 21 donde más se consiguió, las crías fértiles pasaron del 54 % al 83 %. La correlación entre lo que se encaja y lo que se gana es de 0,81. También se repite en mundos nuevos la del 082: 0,76.

## Conclusión

**El sitio de las piezas vitales es una causa de que dos familias se entiendan.** Moverlas lo rompe casi siempre, sin tocar lo que hace el programa. Cuando se consigue encajarlas, buena parte se repara.

**Lo que falló** es suponer que un giro bastaría para reparar. Girar mueve todo a la vez, y solo sirve si las dos familias se separaron así. En la mayoría de los mundos no fue el caso.

**Lo que no prueba:**

- Que sea la única causa. Desordenar el resto también daña algo.
- Por qué el giro no repara más. Puede que las piezas hayan cambiado de orden o de distancia entre sí, o que sean otras. No lo he medido.
- Nada para otras formas de mezclar.

**Siguiente paso posible:** mirar en qué se diferencian las piezas vitales de dos hermanas que un giro no reconcilia: si son las mismas en otro orden, las mismas a otra distancia, o piezas distintas para el mismo trabajo.
