# 156: ¿Ayuda que sigan empeorando?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 155, con parásitos agresivos desde el principio la mezcla ganaba mundos enseguida y luego los iba perdiendo. Con los que empeoraban poco a poco, los conservaba. Pero unos empezaban con 20 crías y otros con 3, así que no se ve si lo que ayuda es seguir empeorando o haber empezado mansos. **Si todos empiezan igual de agresivos, ¿ayuda a la mezcla que puedan ir a más?**

## Diseño

175 mundos nuevos (semillas 156001 a 156175), con las partidas largas del 155: mitad que mezcla todas sus crías y mitad que se reproduce sola, con los mismos programas. Una de cada cien crías cambia de costumbre, cada cría mide lo mismo que su madre y la longitud no cuesta nada. Duran 72.000 ticks. Una partida de cada tipo por mundo:

- **Fijos:** dejan 20 crías siempre, como los malos del 155.
- **Pueden empeorar:** empiezan también con 20, pero cada uno hereda cuántas deja y ese número puede cambiar.

Ser agresivo no cuesta nada en ninguna de las dos.

**La medida** es qué parte de los vivos se mezcla, de media en cada tramo de 8.000 ticks. Es más fina que contar mundos ganados, que aquí cambian poco. «El principio» es el primer tramo y «el final», la media de los tres últimos.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (156901 a 156920), que no se usa. Parte de los vivos que se mezcla, de media:

| Ticks | 8.000 | 24.000 | 40.000 | 56.000 | 72.000 |
|---|---|---|---|---|---|
| Pueden empeorar | 42 % | 34 % | 36 % | 39 % | **42 %** |
| Fijos | 45 % | 36 % | 28 % | 32 % | **35 %** |

Del principio al final la mezcla no cambia con los que pueden empeorar y baja 12 puntos con los fijos. La diferencia va a favor de los primeros en 15 de 20 mundos. Los que pueden empeorar acaban dejando unas 29 crías.

Elegí la medida y los tres últimos tramos mirando este ensayo.

## Criterio

**Validez:** hacen falta 150 mundos con víctimas vivas en todos los tramos de las dos partidas. **Control positivo:** los que pueden empeorar acaban heredando más de 20 crías de media en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, bilaterales, sobre la diferencia media entre las dos partidas del mismo mundo. Comparo con lo que sale al cambiarle el signo al azar a cada mundo (`signFlipP` en `experiments/stats.ts`), umbral p < 0,025 cada una:

1. **¿Le va mejor con el tiempo?** Cuento cuánto cambia la parte que se mezcla del principio al final. **Predigo** que el cambio es mejor con los que pueden empeorar.
2. **¿Acaba con más?** **Predigo** que al final se mezclan más con los que pueden empeorar.

**Potencia:** con efectos como los del ensayo, más del 99 % para la primera y un 93 % para la segunda. Si la segunda es de 6 puntos en vez de 9, un 61 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Seguir empeorando ayuda a la mezcla, aunque ya empiecen siendo agresivos |
| Sí | No | Frena la pérdida, pero no veo que al final haya más mezcla |
| No | Sí | Raro: habría diferencia desde el principio |
| No | No | No veo que importe; lo del 155 vendría de empezar mansos |

**Sin predicción:** cuánto cambia la mezcla con cada tipo por separado, y con cuál acaba teniendo más mundos.

## Límites conocidos

- Seguir empeorando y ser peores van juntos: los que pueden empeorar acaban pasando de 20. Si ayudan, no sabré si es por el cambio o por dejar 29 crías. Para eso haría falta otro con 29 fijas.
- Son menos mundos que en el 155 porque cada uno tarda más y no quiero acercarme al tope de tiempo de GitHub.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 156001 156175 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/156-que-sigan-empeorando/run.ts
node experiments/156-que-sigan-empeorando/analyze.ts
```

## Resultados

Ejecutado la mañana del 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 172 de los 175 mundos; pedía 150. **Control positivo:** los que pueden empeorar acaban heredando más de 20 crías en 166 de 172 mundos, 31 en la mediana.

1. **¿Le va mejor con el tiempo? Sí.** Del principio al final, la parte que se mezcla cambia 10 puntos mejor con los que pueden empeorar, con un intervalo del 95 % de 6 a 14, p = 0,00005. Predicción cumplida.
2. **¿Acaba con más? Sí.** Al final se mezclan 9 puntos más con los que pueden empeorar, de 5 a 14, p = 0,0002. Predicción cumplida.

| Parte que se mezcla | 8.000 ticks | 24.000 | 40.000 | 56.000 | 72.000 |
|---|---|---|---|---|---|
| Pueden empeorar | 47 % | 41 % | 41 % | 42 % | **42 %** |
| Fijos en 20 | 48 % | 38 % | 34 % | 33 % | **33 %** |

**Lo que miraba sin predicción:**

- **Con los dos pierde algo:** 5 puntos con los que pueden empeorar (de 1 a 9) y 15 con los fijos (de 12 a 19).
- **En mundos ganados** también se nota: al final tiene 83 de 172 con los que pueden empeorar y 63 con los fijos. De los 48 que tiene solo con uno de los dos, 34 son con los primeros, p = 0,006.
- **Conserva más:** 73 de los 91 mundos que tenía al principio, contra 59 de 97.

## Conclusión

**Aunque todos empiecen igual de agresivos, que los parásitos puedan ir a más ayuda a la mezcla.** La pérdida del 155 no venía solo de que unos empezaran mansos y otros no.

**La mayor parte de la diferencia es que frena la caída,** no que la mezcla avance. Con los que pueden empeorar cae al principio y luego se queda en torno al 41 o 42 %. Con los fijos sigue bajando hasta un tercio.

**Lo que no prueba:** si ayuda el cambio en sí o que al final dejen 31 crías en vez de 20. Para separarlo hacen falta parásitos que dejen 30 desde el principio.
