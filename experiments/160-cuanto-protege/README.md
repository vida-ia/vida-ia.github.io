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
