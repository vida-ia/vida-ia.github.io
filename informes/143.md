# 143: ¿Y si a los programas les quito lo que no usan?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 142, los programas que evolucionaron mezclándose aguantaban mejor la mezcla, y tenían menos instrucciones vivas y más relleno. ¿Aguantan **por** ese relleno? Se lo quito a todos y miro si la ventaja sigue.

## Diseño

300 mundos nuevos (semillas 143001 a 143300), sin parásitos y sin pagar por la longitud. Como en el 142, cada uno se adapta dos veces: **con costumbre** (todas las crías se mezclan desde que cambia la comida) y **sin costumbre** (todos se reproducen solos).

Cada población juega dos veces:

- **Entera:** tal como salió.
- **Sin relleno:** a cada programa le quito las instrucciones que nunca pueden ejecutarse y corrijo sus saltos. **El programa hace exactamente lo mismo que antes**; hay una prueba automática que lo comprueba con 500 programas al azar.

En cada partida, **dos mitades idénticas** comparten mundo durante 3.000 ticks: una mezcla todas sus crías con cualquiera y la otra se reproduce sola. Cuatro partidas por caso, con mutación.

**La medida:** qué parte de los vivos es de la mitad que se mezcla, de media en las partidas donde queda alguien. A los 1.000 ticks para la primera prueba y **a los 250 para la segunda**, porque sin relleno a los 1.000 casi no quedan y ahí no se distinguiría nada.

## Qué he visto antes de lanzar

Un prototipo de 5 mundos (143931 a 143935) y **un ensayo de 20** (143901 a 143920), que no se usan. Parte de los vivos que se mezcla, mediana del ensayo:

| | Longitud | A los 250 ticks | A los 1.000 |
|---|---|---|---|
| Con costumbre, enteros | 218 | 47,8 % | **43,5 %** |
| Con costumbre, sin relleno | 28 | 31,2 % | **2,8 %** |
| Sin costumbre, enteros | 175 | 42,8 % | 25,2 % |
| Sin costumbre, sin relleno | 41 | 30,2 % | 5,9 % |

- **Quitar el relleno hunde a la mezcla** en los 20 mundos, en la población con costumbre.
- **Sin relleno, la costumbre ayuda en 12 de 20** a los 250 ticks. Con esos mundos no puedo decir ni que sí ni que no.

## Criterio

**Validez:** hacen falta 240 mundos con las dos poblaciones vivas y alguna partida con vivos en cada caso. **Control positivo:** repetir el 142. Con los programas enteros, a la mezcla le va mejor en la población con costumbre, con p < 0,05.

Dos pruebas principales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Aguantan por el relleno?** En la población con costumbre, a los 1.000 ticks, los enteros contra los mismos sin relleno. Binomial bilateral. **Predigo** que a la mezcla le va mejor con los enteros en la mayoría.
2. **¿Queda algo de la costumbre sin él?** Sin relleno, a los 250 ticks, la población con costumbre contra la otra. Binomial bilateral. **Predigo** que a la mezcla le sigue yendo mejor con costumbre en la mayoría, porque en el 059 la costumbre ya ayudaba a programas cortos. Si no sale, una prueba de equivalencia dirá si la ventaja, de haberla, es menor de 60 mundos de cada 100.

**Potencia:** con 290 mundos decididos, para ver una ventaja, 97 % si la proporción real es de 62 de cada 100 y 87 % si es de 60. Para afirmar que no la hay, 86 % si de verdad es la mitad.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Con costumbre, mejor | El relleno es lo que más protege, y la costumbre deja además algo en la parte viva |
| Sí | Equivalentes | Sin relleno no queda ventaja que importe: la costumbre protegía a través de él |
| Sí | Con costumbre, peor | La costumbre protege solo por el relleno, y deja una parte viva más frágil |
| Sí | No se sabe | El relleno protege, y no sé si queda algo más |
| No se ve | Cualquiera | No veo que aguanten por el relleno |

**Secundarias, sin umbral:** lo mismo a los demás tiempos, y el efecto de quitar el relleno en la población sin costumbre.

## Límites conocidos

- Quitar el relleno también acorta el programa. No separa «tener relleno» de «ser largo», que aquí son casi lo mismo.
- Quito lo que nunca podría ejecutarse. Puede quedar algo que en la práctica tampoco se ejecute.
- Los programas más cortos sufren menos mutaciones, pero las dos mitades de cada partida tienen los mismos.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 143001 143300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/143-sin-relleno/run.ts
node experiments/143-sin-relleno/analyze.ts
```

## Resultados

Ejecutado la tarde del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 240. **Control positivo:** se repite el 142. Con los programas enteros, a la mezcla le va mejor con costumbre en 244 de 299.

1. **¿Aguantan por el relleno? Sí.** Con costumbre, a la mezcla le va mejor con los enteros que sin relleno en 286 de 299 mundos, p = 4e-68. Predicción cumplida.
2. **¿Queda algo de la costumbre sin él? Sí.** Sin relleno, a los 250 ticks, le va mejor con costumbre en 226 de 300, p = 5e-19. Predicción cumplida.

| Parte de los vivos que se mezcla (mediana) | Longitud | A los 250 ticks | A los 1.000 |
|---|---|---|---|
| Con costumbre, enteros | 251 | 48,0 % | **42,9 %** |
| Con costumbre, sin relleno | 22 | **35,9 %** | **4,3 %** |
| Sin costumbre, enteros | 164,5 | 40,0 % | 19,4 % |
| Sin costumbre, sin relleno | 29 | **19,6 %** | 0,3 % |

**Secundarias, sin umbral:** quitar el relleno también hunde a la mezcla en la población sin costumbre, en 257 de 271 mundos a los 1.000 ticks. Y sin relleno, la costumbre sigue ayudando a los 1.000 ticks, en 205 de 277.

**El ensayo se quedaba corto en la segunda:** allí la costumbre ayudaba en 12 de 20.

## Conclusión

**La costumbre de mezclarse protege de dos maneras.** La que más pesa es el relleno: los mismos programas, haciendo lo mismo, casi no aguantan la mezcla si se lo quito. La otra está en la parte viva, que también aguanta mejor.

**Ninguna de las dos hace que mezclarse compense.** Solo hacen que duela menos.

**Lo que no prueba:**

- Qué tiene esa parte viva. Es más corta (22 instrucciones contra 29), y puede que también esté mejor colocada o que se parezca más a la de los demás.
- Que el relleno haya aparecido *para* proteger. Pudo acumularse porque alargarse es gratis.
