# 150: ¿Vuelve la mezcla si los parásitos siguen el paso?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 149 añadí a los programas un relleno que nunca se ejecuta. Los parásitos casi desaparecieron y la mezcla dejó de imponerse en todos los mundos. Las dos cosas iban juntas, y no probé que una causara la otra. **Si la mezcla pierde porque faltan parásitos, debería volver al devolverles la fuerza,** con los mismos programas largos.

## Diseño

240 mundos nuevos (semillas 150001 a 150240), con las reglas del 149: mitad que mezcla todas sus crías y mitad que se reproduce sola, una de cada cien crías cambia de costumbre, cada cría mide lo mismo que su madre, la longitud no cuesta nada, y los parásitos empiezan dejando 3 crías y evolucionan. Partidas de 24.000 ticks, dos de cada tipo:

| | Los programas | Los parásitos |
|---|---|---|
| **Cortos** | Tal cual | Como siempre |
| **Largos, estrictos** | Con 16 instrucciones de relleno | Como siempre, igual que en el 149 |
| **Largos, tolerantes** | Con el mismo relleno | Les importa menos cada diferencia |

Un parásito entra con probabilidad 0,5 por cada instrucción en que su víctima difiere de la que conoce. Un programa el doble de largo acumula el doble de diferencias. **Los tolerantes lo compensan:** a cada diferencia le aplican 0,5 elevado a la proporción entre la longitud sin relleno y con él. Con programas de 18 y 34 instrucciones sale 0,69. No he ajustado ese número: sale de la cuenta.

**La medida** es la de los anteriores: qué parte de los vivos se mezcla, de media en los últimos 8.000 ticks y en las dos partidas. La mezcla se impone en un mundo si pasa de la mitad.

## Qué he visto antes de lanzar

**Un primer diseño que descarté.** Los parásitos ignoraban lo que nunca se ejecuta. En 20 mundos la mezcla no se impuso en ninguno. No era una prueba limpia: basta una mutación en el salto para que el relleno quede al descubierto, y el parásito ve de golpe un programa muy distinto.

**El diseño de ahora:** un prototipo de 7 mundos (150931 a 150937) y **un ensayo de 20** (150901 a 150920), que no se usan. Los números del ensayo:

| | Cortos | Largos, estrictos | Largos, tolerantes |
|---|---|---|---|
| Mundos en que la mezcla se impone | 5 de 20 | 0 de 20 | **4 de 20** |
| Parte que se mezcla (mediana) | 6 % | 10 % | **27 %** |
| Víctimas que matan en total (mediana) | 54.538 | 925 | **28.034** |

Con los tolerantes se mezclan más que con los estrictos en 16 de 20 mundos.

## Criterio

**Validez:** hacen falta 200 mundos con víctimas vivas en los últimos 8.000 ticks en los tres tipos de partida. **Control positivo:** los tolerantes matan más que los estrictos en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales, umbral p < 0,025 cada una. Comparan los programas largos entre sí:

1. **¿Vuelve a imponerse la mezcla?** Cuento los mundos donde se impone con un solo tipo de parásito. **Predigo** que en la mayoría de ellos es con los tolerantes.
2. **¿Se mezclan más?** **Predigo** que se mezclan más con los tolerantes en la mayoría de los mundos.

**Potencia:** para la primera espero unos 48 mundos; con 45 se vería el 87 % de las veces si tres de cada cuatro son con los tolerantes. Para la segunda, con 240 mundos, 93 % si la proporción real es de 62 de cada 100.

| Cumplen | Lectura |
|---|---|
| Las dos | La mezcla perdía en los programas largos porque los parásitos no los seguían |
| Solo la 1 | Vuelve en algunos mundos, no en general |
| Solo la 2 | Se mezclan más, pero no lo bastante para imponerse |
| Ninguna | Devolver la fuerza a los parásitos no basta |

**Secundarias, sin umbral:** en cuántos mundos se impone la mezcla en cada caso, los largos con tolerantes contra los cortos, y si con los tolerantes se mezclan más donde matan más.

## Límites conocidos

- Los tolerantes matan la mitad que los parásitos de los programas cortos. La compensación no los iguala del todo.
- Un parásito tolerante también reconoce mejor a los hijos de la mezcla. Eso va en contra de lo que predigo.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`. Son 240 mundos y no 300 porque cada uno tarda más que en los anteriores.

```sh
seq 150001 150240 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/150-parasitos-que-no-se-pierden/run.ts
node experiments/150-parasitos-que-no-se-pierden/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 240 mundos; pedía 200. **Control positivo:** los tolerantes matan más que los estrictos en 239 de 240.

1. **¿Vuelve a imponerse la mezcla? Sí.** Con programas largos se impone en 52 mundos con los parásitos tolerantes y en **ninguno** con los estrictos, p = 4e-16. Predicción cumplida.
2. **¿Se mezclan más? Sí.** En 178 de 240 mundos, p = 4e-14. Predicción cumplida.

| | Cortos | Largos, estrictos | Largos, tolerantes |
|---|---|---|---|
| Mundos en que la mezcla se impone | 56 | **0** | **52** |
| Parte que se mezcla (mediana) | 14 % | 9 % | 17 % |
| Víctimas que matan en total (mediana) | 50.219 | 877 | 25.012 |

**Secundarias, sin umbral:**

- **Largos con tolerantes y cortos quedan parecidos:** 52 mundos contra 56. De los 44 que cambian, 20 son a favor de los largos, p = 0,65. No he probado que sean iguales.
- **Con los tolerantes se mezclan más donde matan más:** correlación de 0,58.

## Conclusión

**Los programas largos no estaban reñidos con la mezcla. Lo que faltaba eran parásitos que pudieran seguirlos.** Con los mismos programas y el mismo relleno, devolver la fuerza a los parásitos devuelve la mezcla a uno de cada cinco mundos.

Con esto se cierra la cadena que empezó en el 147:

1. Los parásitos que evolucionan se vuelven agresivos y empujan a mezclarse.
2. Un programa largo cambia más en cada cría y se les escapa solo.
3. Sin parásitos que aprieten, mezclarse no compensa.
4. Si los parásitos vuelven a seguirles el paso, compensa otra vez.

**Lo que no prueba:**

- Por qué, con la misma presión, la mezcla se impone en unos mundos y en otros no. Sigue perdiendo en cuatro de cada cinco.
- Que no haya algo más. Ser tolerante cambia también a quién reconoce el parásito entre los hijos de la mezcla.
