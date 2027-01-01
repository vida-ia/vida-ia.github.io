# 152: ¿Sirve de algo que los antepasados ya se mezclaran?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 151 una regla anunció dónde ganaría la mezcla mirando dos rasgos de los programas: que fueran cortos y que aguantaran bien mezclarse. La longitud la había cambiado yo en el 149 y es una causa. El aguante solo lo había mirado. **Ahora lo cambio.** Si es una causa, al subirlo la mezcla debería imponerse en más mundos, y la regla dice en cuántos.

## Diseño

300 mundos nuevos (semillas 152001 a 152300). Cada mundo se adapta dos veces desde el mismo principio, sin parásitos. Son iguales hasta los 25.000 ticks y desde ahí siguen dos caminos durante 40.000:

- **Antepasados solos:** todos tienen un solo padre, como hasta ahora.
- **Antepasados que se mezclaban:** todas las crías se mezclan con cualquiera del mundo. En el 142, eso hizo que los programas aguantaran mejor la mezcla.

Con los programas de cada camino hago lo mismo que en el 151: mido su longitud y su aguante sin parásitos, y después juego dos partidas de 24.000 ticks, mitad que se mezcla y mitad que no, con parásitos que empiezan dejando 3 crías y evolucionan. La mezcla se impone en un mundo si se mezclan más de la mitad de los vivos, de media en los últimos 8.000 ticks.

**Lo que promete la regla** es la del 151 sin tocar: 1 / (1 + e^-x), con x = 3,4 - 0,34 × longitud + 8,4 × aguante.

## Qué he visto antes de lanzar

Un prototipo de 8 mundos (152931 a 152938) y **un ensayo de 20** (152901 a 152920), que no se usan. Los números del ensayo:

| | Antepasados solos | Antepasados que se mezclaban |
|---|---|---|
| Aguante (mediana) | 0,15 | **0,28** |
| Lo que promete la regla | 31 % | **51 %** |
| Mundos en que la mezcla se impone | 8 de 20 | **8 de 20** |

El aguante sube en 16 de 20 mundos y la mezcla no gana ni un mundo. En el prototipo pasó lo mismo: el aguante subió en los 8 y la mezcla se impuso en 3 de cada lado. **Esperaba que ganara más. Predigo lo que he visto.**

## Criterio

**Validez:** hacen falta 240 mundos con todas las medidas en los dos caminos. **Control positivo:** el aguante es mayor con antepasados que se mezclaban en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales. Cada una usa el intervalo del 95 % de una media, sacado de 10.000 repeticiones con mundos elegidos al azar:

1. **¿Cambia en cuántos mundos se impone?** Predigo que no en nada que importe: el intervalo de la diferencia queda entero entre -10 y +10 puntos.
2. **¿Se queda corta la mejora?** Predigo que sí: la mejora real menos la que promete la regla queda entera por debajo de cero. En el ensayo la regla prometía 20 puntos más.

**Potencia:** en la primera, 76 % si no hay ninguna diferencia y tres de cada diez mundos cambian de lado, y solo 47 % si la diferencia real es de 4 puntos. **Puede quedar sin resolver.** La segunda es mucho más segura: si la regla acertara al cambiar el aguante, la mejora sería de unos 20 puntos.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Subir el aguante así no ayuda a la mezcla. Lo anunciaba, pero no era la causa |
| No | Sí | Si ayuda, es menos de lo que promete la regla |
| No | No | El aguante puede ser una causa, como decía la regla |
| Sí | No | Este camino no cambió el aguante lo bastante para saberlo |

**Secundarias, sin umbral:** si se mezclan más a los 2.000, 8.000, 16.000 y 24.000 ticks, y cuánto matan los parásitos. En el ensayo, a los 2.000 ticks había 183 parásitos con antepasados que se mezclaban y 818 con los otros. **Sospecho** que venir de padres mezclados hace a los programas más distintos entre sí, y eso frena a los parásitos por su cuenta.

## Límites conocidos

- Mezclarse durante 40.000 ticks no cambia solo el aguante. También puede cambiar la longitud, la variedad o qué tal viven.
- Así que un «no» dice que **este** modo de subirlo no ayuda, no que ninguno lo haga.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 152001 152300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/152-antepasados-que-mezclaban/run.ts
node experiments/152-antepasados-que-mezclaban/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 240. **Control positivo:** el aguante es mayor con antepasados que se mezclaban en 243 de 300, p = 2e-28.

1. **¿Cambia en cuántos mundos se impone? No se sabe.** La mezcla se impone en 85 mundos con antepasados que se mezclaban y en 70 con los otros: 5 puntos más, con un intervalo de -1,3 a +11,3. Se sale del margen de 10 por poco. **Mi predicción no se cumple.**
2. **¿Se queda corta la mejora? Sí.** La regla prometía 22 puntos más y son 5. La diferencia es de -17 puntos, con un intervalo de -23 a -11. Predicción cumplida.

| Mediana | Antepasados solos | Antepasados que se mezclaban |
|---|---|---|
| Aguante | 0,10 | 0,27 |
| Parte que se mezcla al final | 12 % | 27 % |
| Parásitos a los 2.000 ticks | 586 | **85** |
| Víctimas que matan en total | 49.773 | **33.066** |

**Secundarias, sin umbral:**

- **De media sí se mezclan algo más al final,** en 170 de 300 mundos, p = 0,024.
- **La ventaja se va gastando.** Se mezclan más con antepasados que se mezclaban en 214 mundos a los 2.000 ticks, 182 a los 8.000, 174 a los 16.000 y 168 a los 24.000.
- **Los parásitos matan menos** con antepasados que se mezclaban en 188 de 300 mundos. Encaja con mi sospecha de que los programas son más distintos entre sí, pero no he medido esa variedad.
- **La longitud no cambia:** más largos en 158 de 300.

## Conclusión

**Subir el aguante así ayuda poco o nada a que la mezcla se imponga.** Si ayuda, es mucho menos de lo que decía la regla.

**La regla del 151 anuncia bien y explica mal.** Acertaba en mundos donde nadie había tocado nada. Al cambiar yo uno de sus dos rasgos, dejó de valer. Lo que anunciaba el aguante debía de ir unido a otra cosa, o mezclarse durante 40.000 ticks trae algo que lo compensa.

**Lo que no prueba:**

- Que el aguante no importe. Este modo de subirlo cambia más cosas a la vez, y una de ellas frena a los parásitos.
- Que no haya una mejora pequeña. Con 5 puntos de diferencia harían falta muchos más mundos.
