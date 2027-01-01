# 160: ¿Cuánto hay que mezclarse para librarse de los parásitos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 159, cuando una mitad se mezclaba siempre, los parásitos casi desaparecían para todos. Allí convivían dos costumbres. **Si una población entera se mezcla en la misma parte de sus crías, ¿cuánto hace falta para quitarse de encima a los parásitos?**

## Diseño

120 mundos nuevos (semillas 160001 a 160120), con los parásitos del 159, que dejan 20 crías siempre. Cada mundo se juega cuatro veces con los mismos 1.200 programas. En cada partida **todos** se mezclan en la misma parte de sus crías, y nadie cambia de costumbre:

- **Nunca.**
- **Una** de cada diez crías.
- **Tres** de cada diez.
- **Siempre.**

Cada cría mide lo mismo que su madre, la longitud no cuesta nada y las partidas duran 24.000 ticks. No son 72.000 porque en el ensayo las dosis ya se separaban mucho desde los 8.000.

**La medida** es cuántas víctimas matan los parásitos en toda la partida.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (160901 a 160920), que no se usa. En uno se extinguió la población con las cuatro dosis y no cuenta. Víctimas en toda la partida, en la mediana de los mundos:

| Se mezclan en | Nunca | 1 de cada 10 | 3 de cada 10 | Siempre |
|---|---|---|---|---|
| Víctimas | **147.826** | 19.169 | 6.810 | **2.576** |
| De las de «nunca» quedan | 100 % | 14 % | 5 % | 2 % |

- Con una de cada diez mueren menos que con nunca en los 19 mundos.
- **Ese primer paso evita más muertes que todos los demás juntos** en 16 de 19.
- Con siempre mueren menos que con tres de cada diez en 15 de 19.

## Criterio

**Validez:** hacen falta 100 mundos con víctimas vivas al final de las cuatro partidas. Una población extinguida deja de tener muertes, y parecería protegida. **Control positivo:** con nunca, los parásitos matan más de 1.200 víctimas en la mayoría de los mundos, con p < 0,05.

Tres pruebas principales, binomiales y bilaterales, umbral p < 0,0167 cada una:

1. **¿Protege una de cada diez?** **Predigo** que mueren menos que con nunca en la mayoría de los mundos.
2. **¿Está casi todo en el primer paso?** **Predigo** que pasar de nunca a una de cada diez evita más muertes que pasar de una de cada diez a siempre, en la mayoría de los mundos.
3. **¿Sigue sirviendo mezclarse más?** **Predigo** que con siempre mueren menos que con tres de cada diez, en la mayoría de los mundos.

**Potencia,** con 110 mundos: un 96 % si la proporción real es de 70 de cada 100 y un 73 % si es de 65.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | Un poco de mezcla quita casi todos los parásitos; más mezcla quita algo más, cada vez menos |
| Sí | Sí | No | Un poco basta, y no veo que mezclarse del todo añada nada |
| Sí | No | Sí | Cada paso cuenta; no hay un atajo |
| No | Cualquiera | Cualquiera | Una de cada diez no basta para proteger a una población entera |

**Sin predicción:** la comparación entre una y tres de cada diez, las crías que nacen y las extinciones.

## Límites conocidos

- Menos muertes no quiere decir que a la población le vaya mejor en todo: mezclarse también estropea crías. Por eso guardo cuántas nacen.
- Aquí nadie compite con otra costumbre. Lo que mejor protege a todos no tiene por qué ser lo que gana cara a cara.
- Las muertes cuentan desde el principio, cuando los parásitos aún no se han adaptado a los programas.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 160001 160120 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/160-cuanto-protege/run.ts
node experiments/160-cuanto-protege/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 119 de los 120 mundos; pedía 100. **Control positivo:** con nunca, los parásitos matan más de 1.200 víctimas en los 119 mundos.

1. **¿Protege una de cada diez? Sí,** en los 119 mundos, p = 3e-36. Predicción cumplida.
2. **¿Está casi todo en el primer paso? Sí.** Pasar de nunca a una de cada diez evita más muertes que pasar de ahí a siempre en 112 de 119 mundos, p = 2e-25. Predicción cumplida.
3. **¿Sigue sirviendo mezclarse más? Sí.** Con siempre mueren menos que con tres de cada diez en 113 de 119 mundos, p = 1e-26. Predicción cumplida.

| Se mezclan en | Nunca | 1 de cada 10 | 3 de cada 10 | Siempre |
|---|---|---|---|---|
| Víctimas en toda la partida (mediana) | **139.741** | 15.769 | 3.385 | **816** |
| De las de «nunca» quedan | 100 % | 14 % | 3,8 % | 0,8 % |
| Crías nacidas (mediana) | 864.026 | 763.434 | 742.069 | 630.782 |
| Vivos al final (mediana) | 917 | 993 | 989 | 979 |

**Lo que miraba sin predicción:** con tres de cada diez mueren menos que con una en 113 de 119 mundos. Solo se extinguió una población, con una de cada diez; no da para decir nada.

## Conclusión

**Un poco de mezcla quita a una población casi todos sus parásitos.** Con una de cada diez crías desaparece el 86 % de las muertes. Lo que viene después sigue ayudando, pero queda cada vez menos por evitar.

**Encaja con lo que eligen solos.** En el 158 se quedaron en el 28 % de las crías, cerca de donde ya casi no hay muertes que evitar.

**Lo que no prueba:**

- Por qué nacen menos crías donde más se mezclan. Mueren menos y hay menos huecos que llenar, y además la mezcla estropea algunas. Aquí no se separa.
- Si una población así aguanta cuando aparecen unos pocos que no se mezclan nunca y aprovechan la protección de los demás.
