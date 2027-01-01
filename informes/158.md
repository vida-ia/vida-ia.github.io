# 158: ¿Cuánto se mezclan si pueden elegir?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Hasta ahora, en esta serie, cada programa se mezclaba en todas sus crías o en ninguna, y los mundos acababan casi siempre en un extremo. Pero muchos seres vivos alternan: se reproducen solos casi siempre y de vez en cuando con pareja. **Si cada uno hereda cuánto se mezcla, ¿dónde se quedan?**

## Diseño

150 mundos nuevos (semillas 158001 a 158150). Cada programa tiene una **dosis**: en cuántas de cada diez crías se mezcla, de 0 a 10. Los 1.200 que empiezan la reciben al azar. Las crías la heredan de su madre, y una de cada veinte sale con un punto más o uno menos.

El resto es como en el 157: los que se mezclan lo hacen con cualquiera de los vivos, cada cría mide lo mismo que su madre, la longitud no cuesta nada y las partidas duran 72.000 ticks. Dos por mundo, con los mismos programas y las mismas dosis:

- **Con parásitos** que dejan 20 crías siempre.
- **Sin parásitos.**

**La medida** es la dosis media de los vivos en cada tramo de 8.000 ticks. «El final» es la media de los tres últimos.

**Nuevo en el simulador:** `dose` y `doseRate`, apagados por defecto y con prueba automática. Lo anterior sigue saliendo idéntico.

## Qué he visto antes de lanzar

Un prototipo de 6 mundos (158931 a 158936) y **un ensayo de 20** (158901 a 158920), que no se usan. Dosis media en el ensayo:

| Ticks | Al empezar | 8.000 | 24.000 | 40.000 | 72.000 |
|---|---|---|---|---|---|
| Con parásitos | 50 % | 40 % | 29 % | 27 % | **30 %** |
| Sin parásitos | 50 % | 18 % | 9 % | 11 % | **11 %** |

Al final la dosis es mayor con parásitos en 17 de 20 mundos, y queda por debajo de la mitad en 18. También se repite lo de la longitud que vi explorando en el 157: cuanto más largos son los programas, menos se mezclan, con una correlación de -0,75.

**Sin parásitos no llega a cero** porque las crías siguen cambiando de dosis, y desde cero solo se puede subir. Ese 10 % es el suelo con el que hay que comparar.

## Criterio

**Validez:** hacen falta 120 mundos con vivos en todos los tramos de las dos partidas. **Control positivo:** sin parásitos la dosis acaba por debajo de la mitad, de donde parte, en la mayoría de los mundos, con p < 0,05.

Tres pruebas principales, bilaterales, umbral p < 0,0167 cada una:

1. **¿Se mezclan más con parásitos?** **Predigo** que al final la dosis es mayor con ellos en la mayoría de los mundos.
2. **¿Se quedan en poco?** **Predigo** que con parásitos la dosis acaba por debajo de la mitad en la mayoría de los mundos.
3. **¿Va con la longitud?** **Predigo** que con parásitos la dosis final es menor cuanto más largos son los programas en el primer tramo (correlación de Spearman, comparada con emparejar los mundos al azar).

**Potencia:** más del 99 % para las tres con efectos como los del ensayo. Con 140 mundos, las dos primeras ven una proporción de 65 de cada 100 más del 85 % de las veces.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Con parásitos conviene mezclarse de vez en cuando, ni siempre ni nunca |
| Sí | No | Con parásitos suben la dosis, y no veo que se queden en poco |
| No | Sí | No veo que los parásitos cambien cuánto se mezclan |
| No | No | No veo que la dosis responda a nada |

La tercera se lee aparte. Si sale, el 151 y la exploración del 157 valen también cuando la costumbre es cuestión de grado.

**Sin predicción:** cuántos mundos acaban con dosis altas, y cómo se reparten las dosis dentro de cada mundo.

## Límites conocidos

- La dosis media no dice si todos eligen parecido o si conviven unos que se mezclan mucho con otros que no. Por eso guardo también el reparto.
- Con cambios más frecuentes de dosis el suelo sería más alto.
- Un solo tipo de parásito, muy agresivo.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 158001 158150 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/158-cuanto-mezclarse/run.ts
node experiments/158-cuanto-mezclarse/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 148 de los 150 mundos; pedía 120. **Control positivo:** sin parásitos la dosis acaba por debajo de la mitad en 145 de 148 mundos, p = 3e-39.

1. **¿Se mezclan más con parásitos? Sí.** La dosis final es mayor con ellos en 132 de 148 mundos, p = 7e-24. Predicción cumplida.
2. **¿Se quedan en poco? Sí.** Con parásitos la dosis acaba por debajo de la mitad en 133 de 148 mundos, p = 8e-25. Predicción cumplida.
3. **¿Va con la longitud? Sí.** Cuanto más largos son los programas, menos se mezclan: una correlación de -0,58, p = 0,00005. Predicción cumplida.

| Parte de las crías en que se mezclan | 8.000 ticks | 24.000 | 40.000 | 56.000 | 72.000 |
|---|---|---|---|---|---|
| Con parásitos | 38 % | 27 % | 28 % | 27 % | **28 %** |
| Sin parásitos | 19 % | 12 % | 12 % | 12 % | **12 %** |

**Lo que miraba sin predicción:**

- **Hay mundos de dosis altas, pero pocos:** en 9 de 148 acaban mezclándose en más del 60 % de las crías. La mitad central de los mundos queda entre el 14 y el 35 %.
- **Dentro de cada mundo casi todos eligen parecido.** Las dosis se separan de la media del mundo unos 15 puntos, en la mediana. No son unos que se mezclan siempre y otros nunca.

Por longitud, con los mundos en cinco grupos:

| Instrucciones (mediana del grupo) | 16 | 18 | 21 | 23 | 30 |
|---|---|---|---|---|---|
| Dosis con parásitos | **44 %** | 32 % | 23 % | 22 % | **16 %** |
| Dosis sin parásitos | 13 % | 14 % | 10 % | 11 % | 12 % |

## Conclusión

**Con parásitos, mezclarse de vez en cuando es lo que sale.** Si pueden elegir cuánto, no van ni a siempre ni a nunca: se quedan en algo más de una de cada cuatro crías, más del doble que sin parásitos.

**Los extremos de los experimentos anteriores venían en parte de mis reglas.** Allí solo se podía mezclar todo o nada.

**La longitud cuenta también aquí,** pero solo cuando hay parásitos. Sin ellos la dosis es la misma con programas cortos y largos.

**Lo que no prueba:** que esa dosis sea la mejor. La evolución podría quedarse ahí por otros motivos. Para saberlo hay que enfrentarla a «siempre» y a «nunca».
