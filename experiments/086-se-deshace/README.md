# 086: ¿La mezcla deshace las mejoras?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 063 sospeché por qué mezclarse sale a perder: cuando aparece un programa mejor, sus crías se llevan un trozo de alguien que todavía no ha mejorado, y la mejora se deshace antes de extenderse. Nunca lo había probado. El 085 acaba de descartar otra explicación, la del corrimiento.

## Antecedentes

- Los experimentos 063, 064 y 085.
- Que la recombinación puede romper combinaciones buenas de genes es una idea conocida en biología, parte del llamado coste de la recombinación. No he buscado trabajos nuevos.

## Diseño

120 mundos nuevos (semillas 86001 a 86120). Cada uno vive 25.000 ticks con comida en migajas; ahí guardo la población **antigua**. La comida pasa a banquetes y sigue 40.000 ticks más, siempre con un solo padre. De la población final busco, entre diez programas como mucho, uno que él solo gane a la antigua por 9 a 1. Ese es el programa **mejorado**.

Entonces suelto copias suyas entre la población antigua, 1.200 en total, durante 10.000 ticks **sin mutación**. Hay cuatro casos:

| | Un solo padre | Mezcla (cada cría, con cualquiera) |
|---|---|---|
| **Rara:** 60 copias, 1 de cada 20 | ✓ | ✓ |
| **Común:** 600 copias, la mitad | ✓ | ✓ |

Sin mutación no puede aparecer nada nuevo: la mezcla solo puede conservar, deshacer o combinar lo que ya hay.

**La medida** es un duelo entre la población que deja la mezcla y la que deja un solo padre: 600 de cada una, 3.000 ticks, sin mutación ni mezcla, cuatro partidas, la mitad con los lados cambiados. Así dos poblaciones iguales empatan exactamente.

- **Deshecha:** la mezcla se queda con el 25 % de los descendientes o menos.
- **Ganancia:** con el 75 % o más.

## Qué he visto antes de lanzar

Veinte mundos de ensayo (86901 a 86920), que no se usan:

- Rara: deshecha en 8, ganancia en 1, y casi todos los demás cerca del empate.
- Común: deshecha en 0, ganancia en 0.

## Criterio

**Validez:** un mundo cuenta si aparece un programa mejorado y si, con un solo padre, la población que deja gana a la antigua por 9 a 1 desde los dos comienzos. Hacen falta 100.

Dos pruebas principales, binomiales y bilaterales, umbral p < 0,025 cada una:

1. **¿Se deshace la mejora rara?** Mundos con la mejora deshecha contra mundos con ganancia. **Predigo** más deshechas, y que sean al menos 1 de cada 4 mundos válidos.
2. **¿Es por ser rara?** Mundos en que se deshace solo si es rara, contra mundos en que se deshace solo si es común. **Predigo** más de los primeros.

**Potencia,** por simulación, con 100 mundos: si se deshace en 1 de cada 4 y hay ganancia en 1 de cada 20, 94 %; si la ganancia es de 1 de cada 10, solo 59 %. Con las proporciones del ensayo pasa del 99 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | La mezcla deshace mejoras mientras son raras: se diluyen antes de extenderse |
| Sí | No | Las deshace, pero no por ser raras |
| No | Cualquiera | La sospecha del 063 no se sostiene, o es demasiado rara para importar |

Si una prueba no sale, quedará sin decidir.

**Secundarias, sin umbral:** en cuántos mundos hay empate exacto, cuántas copias exactas quedan y, donde se deshace, si lo que queda es mejor que la población antigua.

## Límites conocidos

- La mejora es de un programa que ha evolucionado durante 40.000 ticks: puede llevar varios cambios a la vez. Una mejora recién aparecida suele ser un solo cambio, y quizá se deshaga menos.
- Todas las crías se mezclan.
- Elijo programas que ganan solos y por mucho. No digo nada de mejoras pequeñas.

## Ejecución

```sh
seq 86001 86120 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/086-se-deshace/run.ts
node experiments/086-se-deshace/analyze.ts
```

## Resultados

Ejecutado la mañana del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez:** se cumple, con 102 mundos; pedía 100. En 4 de los 120 no apareció ningún programa mejorado. En otros 14 la mejora no se impuso ni con un solo padre desde alguno de los dos comienzos.

1. **La mezcla deshace la mejora rara:** en 49 mundos, contra 4 con ganancia, p = 7e-11. Son 48 de cada 100 mundos válidos; pedía 25. Predicción cumplida.
2. **Es por ser rara:** en 45 mundos se deshace solo si empieza rara, y en 1 solo si empieza común, p = 1e-12. Predicción cumplida.

| De 102 mundos | Rara (1 de cada 20) | Común (la mitad) |
|---|---|---|
| Deshecha | 49 | 5 |
| Empate exacto | 29 | 70 |
| Ganancia | 4 | 10 |

El resto queda entre medias.

**Secundarias, sin umbral:** donde se deshizo, lo que queda suele ser algo mejor que la población antigua (mediana del 80 % en el duelo), y claramente mejor en 18 de 49 mundos. Es decir, a veces sobreviven trozos de la mejora, no la mejora entera.

## Conclusión

**La sospecha del 063 se sostiene.** Un programa mejor que empieza siendo raro cría casi siempre con quien no ha mejorado, y sus crías pierden parte de lo que lo hacía mejor. En la mitad de los mundos no se recupera. El mismo programa, si ya es la mitad de la población, se salva casi siempre.

Es una explicación de por qué mezclarse en cada nacimiento sale caro: toda mejora empieza siendo rara. También encaja con el 064, donde mezclar una de cada diez crías no costaba nada.

**Lo que no prueba:**

- Que explique toda la desventaja. No he medido cuánto de lo perdido en el 063 viene de aquí.
- Que pase igual con una mejora de un solo cambio. Las de aquí se acumularon durante 40.000 ticks.

**Siguiente paso posible:** si el problema es criar con quien no ha mejorado, elegir a la pareja más parecida debería salvar las mejoras raras. Sería otra razón para que esa costumbre se extienda, además de las del 073.
