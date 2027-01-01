# 157: ¿Importa quién empieza ganando?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos agresivos los mundos acaban casi siempre en un extremo. En el 156, con parásitos fijos en 20 crías, en el último tramo 89 de 172 mundos tenían menos de un 10 % de mezcla y 57 más de un 60 %. En todas las partidas de esta serie la mezcla empezaba siendo la mitad. **¿Lo decide quién empieza siendo mayoría, o cada mundo tiene ya su final?**

## Diseño

175 mundos nuevos (semillas 157001 a 157175), con las partidas largas y los parásitos fijos del 156: dejan 20 crías siempre. Unos programas mezclan todas sus crías y otros se reproducen solos. Una de cada cien crías cambia de costumbre, cada cría mide lo mismo que su madre y la longitud no cuesta nada. Duran 72.000 ticks. Dos partidas por mundo, con los mismos 1.200 programas en los mismos sitios:

- **Pocos:** al empezar se mezcla uno de cada diez.
- **Muchos:** al empezar se mezclan nueve de cada diez.

**La medida** es la del 156: qué parte de los vivos se mezcla en cada tramo de 8.000 ticks. «El final» es la media de los tres últimos.

**Ojo con una cosa:** como una de cada cien crías cambia de costumbre, si diera igual mezclarse o no, las dos partidas irían solas hacia la mitad y olvidarían cómo empezaron. Si queda huella al final, es porque algo la mantiene.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (157901 a 157920), que no se usa. En uno se murieron todos en una de las partidas y no cuenta. Parte de los vivos que se mezcla, de media:

| Ticks | 8.000 | 24.000 | 40.000 | 56.000 | 72.000 |
|---|---|---|---|---|---|
| Empiezan pocos | **53 %** | 35 % | 34 % | 37 % | **37 %** |
| Empiezan muchos | **62 %** | 49 % | 47 % | 44 % | **47 %** |

No esperaba que los pocos llegaran tan deprisa: en el primer tramo ya son mayoría en 14 de 19 mundos. Al final las dos partidas del mismo mundo caen del mismo lado en 12 de 19, y se parecen algo: una correlación de 0,29. Con más mundos y dos clases de parásitos, en el 156 era de 0,46.

## Criterio

**Validez:** hacen falta 150 mundos con víctimas vivas en todos los tramos de las dos partidas. **Control positivo:** en el primer tramo se mezclan más donde empiezan muchos, en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, umbral p < 0,025 cada una:

1. **¿Tiene cada mundo su final?** Ordeno los mundos por su final en una partida y en la otra, y miro si los dos órdenes se parecen (correlación de Spearman, comparada con emparejar los mundos al azar, en un solo sentido). **Predigo** que sí.
2. **¿Queda huella de quién empezó ganando?** Diferencia media entre las dos partidas al final, cambiando signos al azar. **Predigo** que se mezclan más donde empezaron muchos.

**Potencia:** para la primera, un 97 % si la correlación es la del ensayo y un 71 % si es de 0,2. Para la segunda, un 93 % si la diferencia es de 9 puntos y un 59 % si es de 6.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Cada mundo tira hacia un lado, pero empezar con ventaja todavía cuenta |
| Sí | No | Lo decide el mundo; no veo que importe cómo se empieza |
| No | Sí | Cuenta cómo se empieza, no el mundo |
| No | No | No veo que cuente ninguna de las dos; quedaría la suerte |

**Sin predicción:** en cuántos mundos gana la misma costumbre en las dos partidas, y cómo cambia la diferencia con el tiempo.

## Límites conocidos

- «El mundo» aquí son los programas con los que empieza y dónde están. No separa una cosa de la otra. En el 151 vi dos rasgos de los programas que avisan de quién ganará.
- Las dos partidas comparten también los primeros sorteos, hasta que se separan. Puede hacer que se parezcan un poco más.
- Solo prueba un tipo de parásito, y uno de cada diez no es empezar de cero.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 157001 157175 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/157-quien-empieza-ganando/run.ts
node experiments/157-quien-empieza-ganando/analyze.ts
```
