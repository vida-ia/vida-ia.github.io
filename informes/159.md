# 159: ¿Gana mezclarse de vez en cuando?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 158 cada programa heredaba cuánto se mezclaba, y con parásitos se quedaron en el 28 % de las crías. Eso dice adónde llegan, no que sea lo mejor. **¿Gana esa dosis, cara a cara, a no mezclarse nunca y a mezclarse siempre?**

## Diseño

150 mundos nuevos (semillas 159001 a 159150). Como en el 156 y el 157: dos mitades con los mismos programas comparten mundo durante 72.000 ticks, con parásitos que dejan 20 crías siempre. Una de cada cien crías cambia a la costumbre de la otra mitad, cada cría mide lo mismo que su madre y la longitud no cuesta nada. Una mitad se mezcla siempre en **tres de cada diez crías**. Dos partidas por mundo, según la otra mitad:

- **Contra nunca.**
- **Contra siempre.**

**La medida** es qué parte de los vivos es de la mitad que se mezcla de vez en cuando. «El final» es la media de los tres últimos tramos de 8.000 ticks. Si diera igual, quedaría en torno a la mitad.

**En qué se diferencia del 109.** Allí una de cada diez crías ganaba a nunca y empataba con siempre, con partidas de 10.000 ticks, sin cambios de costumbre, mezclándose solo con los de la misma mitad y con otros parásitos.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (159901 a 159920), que no se usa. Parte de los vivos que se mezcla de vez en cuando, de media:

| Ticks | 8.000 | 24.000 | 40.000 | 56.000 | 72.000 |
|---|---|---|---|---|---|
| Contra nunca | 60 % | 47 % | 44 % | 42 % | **44 %** |
| Contra siempre | 74 % | 73 % | 72 % | 74 % | **74 %** |

- **Contra siempre gana** en 19 de 20 mundos.
- **Contra nunca empieza ganando y luego cede.** Muchos mundos acaban en medio, con las dos costumbres conviviendo.
- **Los parásitos casi desaparecen cuando la otra mitad se mezcla siempre.** En toda la partida matan unas 3.200 víctimas en la mediana, contra 65.000 cuando la otra mitad no se mezcla nunca.

## Criterio

**Validez:** hacen falta 120 mundos con víctimas vivas en todos los tramos de las dos partidas. **Control positivo:** contra nunca, los parásitos matan más de 1.000 víctimas en la mayoría de los mundos, con p < 0,05.

Tres pruebas principales, bilaterales, umbral p < 0,0167 cada una:

1. **¿Gana a siempre?** Mundos en que al final tiene más de la mitad. **Predigo** que la mayoría.
2. **¿Gana a nunca?** Parte media que tiene al final, comparada con la mitad cambiando signos al azar. **Predigo** que se queda por debajo de la mitad.
3. **¿Protege a todos que nadie deje de mezclarse?** Muertes por parásito en toda la partida. **Predigo** que son menos contra siempre que contra nunca, en la mayoría de los mundos.

**Potencia:** más del 99 % para la primera y la tercera con efectos como los del ensayo. Para la segunda, un 87 % si se queda en el 43 % y un 56 % si se queda en el 45 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Por debajo | Mezclarse de vez en cuando es mejor que siempre, pero no echa a los que nunca lo hacen |
| Sí | Por encima | Es mejor que las dos cosas |
| Sí | No se sabe | Es mejor que siempre; contra nunca, no lo sé |
| No | Cualquiera | Lo que salió en el 158 no es la dosis que mejor compite |

**Sin predicción:** en cuántos mundos conviven las dos costumbres.

## Límites conocidos

- Cuando una mitad se mezcla más, cambia los parásitos que sufre la otra. Lo que mido es quién gana estando juntos, no qué tal iría cada una por su lado.
- Los que se mezclan copian trozos de cualquiera, también de la otra mitad.
- Solo pruebo una dosis en medio, tres de cada diez.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 159001 159150 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/159-de-vez-en-cuando-a-prueba/run.ts
node experiments/159-de-vez-en-cuando-a-prueba/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 143 de los 150 mundos; pedía 120. **Control positivo:** contra nunca, los parásitos matan más de 1.000 víctimas en los 143 mundos.

1. **¿Gana a siempre? Sí.** Al final tiene más de la mitad en 131 de 143 mundos, p = 2e-26, con un 73 % de los vivos de media. Predicción cumplida.
2. **¿Gana a nunca? Sí, al revés de lo que predije.** Acaba con un 57 % de los vivos de media, 7 puntos por encima de la mitad, con un intervalo del 95 % de 4 a 11 puntos, p = 0,00005. **Predicción fallada:** esperaba que se quedara por debajo.
3. **¿Protege a todos que nadie deje de mezclarse? Sí.** Los parásitos matan menos contra siempre que contra nunca en 140 de 143 mundos, p = 9e-38: unas 4.700 víctimas en la mediana, contra 59.400. Predicción cumplida.

| Parte que se mezcla de vez en cuando | 8.000 ticks | 24.000 | 40.000 | 56.000 | 72.000 |
|---|---|---|---|---|---|
| Contra nunca | 65 % | 60 % | 58 % | 57 % | **57 %** |
| Contra siempre | 73 % | 74 % | 74 % | 73 % | **72 %** |

**Por qué me equivoqué.** Predije con un ensayo de 20 mundos donde salía un 43 %. Con tan pocos mundos ese número podía estar muy lejos del real, y ya lo avisaba su propio intervalo: de 33 a 53 %. Lo que sí se repite es la forma: empieza con más ventaja y cede un poco.

**Explorando después,** la longitud vuelve a contar. Mundos en cinco grupos, de programas más cortos a más largos:

| Instrucciones (mediana del grupo) | 15 | 18 | 21 | 24 | 30 |
|---|---|---|---|---|---|
| Contra nunca | **77 %** | 65 % | 61 % | 48 % | **34 %** |
| Contra siempre | 64 % | 76 % | 71 % | 76 % | 78 % |

Con programas largos, no mezclarse nunca sale mejor. Y las dos costumbres suelen convivir: en 118 de 143 mundos ninguna baja del 20 %. Ese límite lo elegí al mirar los datos, y los cambios de costumbre ayudan a que ninguna desaparezca.

## Conclusión

**Mezclarse en tres de cada diez crías gana a hacerlo siempre y a no hacerlo nunca.** La dosis adonde llegaron solos en el 158 compite mejor que los dos extremos, aunque contra nunca la ventaja es pequeña y depende del mundo.

**Mezclarse protege también a los demás.** Cuando la otra mitad lo hace siempre, los parásitos casi desaparecen para todos. Eso explica en parte que siempre pierda: paga el coste entero de una protección que aprovechan los dos.

**Lo que no prueba:**

- Que tres de cada diez sea la mejor dosis de todas. Solo he probado esa en medio.
- Cuánto hace falta que se mezcle una población entera para librarse de los parásitos.
