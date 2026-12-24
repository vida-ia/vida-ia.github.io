# 047: Con cuatro veces más tiempo, ¿se para la mejora?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 046 las poblaciones seguían mejorando en el tick 400.000, cada vez menos: 86, 83, 76 y 59 victorias de 90. ¿Se paran si se les da más tiempo? ¿Y se repite lo anterior en mundos nuevos?

## Diseño

60 mundos normales nuevos (semillas 47001 a 47060) hasta el tick 1.600.000. Se guarda la población cada vez que se dobla la edad, de 25.000 a 1.600.000: siete edades.

Los duelos son los del 046, en un mundo lleno: 600 de cada población, sin comida inicial, con mutación, 3.000 ticks, media de 4. En cada mundo:

- Cada edad contra la anterior.
- 1.600.000 contra 400.000, dos doblajes de distancia.
- 800.000 contra sí misma, como control.
- 400.000 contra 25.000 en el mundo lleno y también en el vacío del 045.

## Criterio

**Validez:** al menos 50 mundos con todos los duelos, y que el control no favorezca a ningún grupo (binomial, p > 0,01).

Tres pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,0167 cada una:

1. **¿Se sigue mejorando después del 400.000?** 1.600.000 contra 400.000. **Predigo** que gana la más vieja en más de la mitad de los mundos.
2. **¿Se frena?** El tramo de 25.000 a 50.000 frente al de 800.000 a 1.600.000, en cada mundo. **Predigo** que es mayor el primero.
3. **¿Se repite el compromiso del 046?** 400.000 contra 25.000, en los mundos donde cambia el ganador entre el mundo vacío y el lleno. **Predigo** que los cambios son a favor de los descendientes en el lleno.

| 1 | 2 | Conclusión |
|---|---|---|
| Gana la vieja | Se frena | Mejora sin parar en este plazo, cada vez más despacio |
| Gana la vieja | Sin diferencia | No hay indicios de freno |
| Sin diferencia | Se frena | Compatible con un techo, o con mejoras demasiado pequeñas para verlas |
| Sin diferencia | Sin diferencia | No se distingue |

Que la 1 no salga no demuestra que haya techo: con 60 mundos, una ventaja en el 60 % de ellos se escaparía la mayoría de las veces.

**Descriptivo:** los seis tramos, y la longitud y el número de vivos en cada edad.

## Límites conocidos

- Solo llega a 1.600.000. No dice nada de lo que pase después.
- El mundo es siempre igual: un techo aquí sería el de este mundo, no el de la evolución.
- Ganar al antepasado no dice por cuánto se es mejor en otra escala.

Una ejecución de prueba con edades cien veces menores (semilla 47900) comprueba que el programa funciona. No se usa.

## Ejecución

```sh
seq 47001 47060 | xargs -P 3 -L 1 node --max-old-space-size=256 experiments/047-cuatro-veces-mas/run.ts
node experiments/047-cuatro-veces-mas/analyze.ts
```

## Resultados

Ejecutado el 2026-12-24. Datos en `results.json`.

**Validez:** se cumple. Los 60 mundos tienen todos los duelos y el control reparte 28 a 32 (p = 0,70).

1. **1.600.000 contra 400.000:** la más vieja gana en 42 de 60, p = 0,003.
2. **Se frena:** el primer tramo mejora más que el último en 44 de 60, p = 0,0004.
3. **El compromiso se repite:** al pasar del mundo vacío al lleno, 12 mundos cambian a favor de los descendientes y ninguno al revés, p = 0,0005. Ganan en 47 de 60 en el vacío y en 59 en el lleno.

| Duelo en el mundo lleno | Gana la más vieja, de 60 | Mediana |
|---|---|---|
| 50.000 contra 25.000 | 55 | 0,94 |
| 100.000 contra 50.000 | 57 | 0,94 |
| 200.000 contra 100.000 | 51 | 0,74 |
| 400.000 contra 200.000 | 43 | 0,55 |
| 800.000 contra 400.000 | 47 | 0,65 |
| 1.600.000 contra 800.000 | 42 | 0,61 |

La longitud del genoma apenas cambia (de 57 a 61 instrucciones) y los vivos suben de 1.221 a 1.293.

## Conclusión

**Se cumplen las tres predicciones: mejora sin parar en este plazo, cada vez más despacio.** No hay señal de techo hasta el tick 1.600.000, y el resultado del 046 se repite en mundos nuevos.

**El freno no es continuo por tramos.** Los tres últimos dan 43, 47 y 42: cada vez que se dobla la edad se gana más o menos lo mismo. Como cada tramo dura el doble que el anterior, por tick la mejora sigue siendo cada vez más lenta. Esto lo he visto al mirar la tabla, no lo había predicho.

**Lo que no se puede decir:** que no haya techo más adelante, ni cuánto mejoran en una escala absoluta. En 18 de 60 mundos la población de 1.600.000 no gana a la de 400.000.

**Corrección posterior (048):** no es un compromiso general. Con poca gente, los descendientes empiezan mejor en unos mundos y mucho peor en otros, casi mitad y mitad. Que ganen en un mundo lleno se mantiene.
