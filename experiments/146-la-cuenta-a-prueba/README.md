# 146: ¿Acierta la cuenta con otros precios?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 145 calculé que los parásitos se pararían en 6,1 crías por víctima y se quedaron en 5,9. Acertar una vez puede ser suerte. Si la cuenta entiende algo de lo que pasa, al cambiar el precio de ser agresivo **el punto tiene que moverse adonde diga**.

## Diseño

300 mundos nuevos (semillas 146001 a 146300), como en el 145: víctimas adaptadas durante 65.000 ticks, con un solo padre, que evolucionan junto a los parásitos. Cada parásito hereda cuántas crías deja, y dejar más le acorta la vida. **Todos empiezan en 6.** Las partidas duran 24.000 ticks y hay dos de cada precio.

Un parásito que deja `b` crías muere en cada tick con probabilidad 0,0025 × (1 + b²/k²). Cuanto más pequeño es `k`, más caro sale. La cuenta es la del 145: aguanta quien necesita menos víctimas para reponerse, y eso ocurre en b = 1 + √(1 + k²).

| Precio | k | Lo que dice la cuenta |
|---|---|---|
| Alto | 2,5 | **3,7** crías |
| Medio, el del 145 | 5 | **6,1** |
| Bajo | 8 | **9,1** |

**La medida:** el número medio que heredan los parásitos vivos a los 24.000 ticks, de media en las dos partidas.

## Qué he visto antes de lanzar

Los tres números los calculé antes de probar nada. Después hice un prototipo de 10 mundos (146931 a 146940) y **un ensayo de 20** (146901 a 146920), que no se usan. Medianas a los 24.000 ticks:

| Precio | La cuenta | Prototipo | Ensayo | Parásitos vivos (ensayo) |
|---|---|---|---|---|
| Alto | 3,7 | 2,8 | **3,3** | 91 |
| Medio | 6,1 | 6,4 | **6,2** | 822 |
| Bajo | 9,1 | 8,8 | **8,5** | 1.250 |

**Con el precio alto se queda corta.** Allí hay muy pocos parásitos y muchos vienen de fuera, y la cuenta supone que se mantienen solos.

## Criterio

**Validez:** hacen falta 240 mundos con víctimas vivas al final con los tres precios. **Control positivo:** la medida nota el precio. Con el medio acaban dejando más crías que con el alto, y con el bajo más que con el medio, en la mayoría de los mundos, con p < 0,05 las dos.

Tres pruebas principales, una por precio, umbral p < 0,0167 cada una. **Predigo que la mediana está a menos de un 25 % de lo que dice la cuenta.** Hacen falta las dos cosas, cada una con una binomial bilateral: que la mayoría de los mundos acabe por encima del límite de abajo y que la mayoría acabe por debajo del de arriba.

| | Precio | Entre |
|---|---|---|
| 1 | Alto | 2,77 y 4,62 |
| 2 | Medio | 4,57 y 7,62 |
| 3 | Bajo | 6,80 y 11,33 |

El 25 % lo elegí después de ver el ensayo. En el 145 el margen era de una cría, un 16 %. **La más arriesgada es la primera:** en el ensayo, 13 de 20 mundos pasaban del límite de abajo.

**Potencia:** con 300 mundos decididos, 96 % por comparación si la proporción real es de 62 de cada 100.

| Cumplen | Lectura |
|---|---|
| Las tres | La cuenta sirve para predecir dónde se paran, con un margen del 25 % |
| Solo la 2 y la 3 | Sirve cuando los parásitos se mantienen solos, y no con un precio muy alto |
| Solo la 2 | El acierto del 145 no se extiende a otros precios |
| Otra combinación | La cuenta no basta para explicar dónde se paran |

**Secundarias, sin umbral:** si la mediana queda por encima o por debajo del número exacto, y lo mismo a los 4.000, 8.000 y 16.000 ticks.

## Límites conocidos

- Los tres precios tienen la misma forma. Con otra fórmula podría fallar.
- Con el precio bajo pueden seguir subiendo después de los 24.000 ticks.
- Los que llegan de fuera traen el número de los que ya hay, así que no empujan hacia ningún lado, pero mantienen vivos a parásitos que solos desaparecerían.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 146001 146300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/146-la-cuenta-a-prueba/run.ts
node experiments/146-la-cuenta-a-prueba/analyze.ts
```

## Resultados

Ejecutado la noche del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 240. **Control positivo:** con el precio medio dejan más crías que con el alto en 296 de 299 mundos, y con el bajo más que con el medio en 282 de 300.

| Precio | La cuenta | Mediana | Por encima del límite de abajo | Por debajo del de arriba |
|---|---|---|---|---|
| 1. Alto | 3,7 | **3,1** | 195 de 300, p = 2e-7 | 290 de 300, p = 1e-72 |
| 2. Medio | 6,1 | **6,0** | 281 de 300, p = 6e-61 | 275 de 300, p = 2e-54 |
| 3. Bajo | 9,1 | **8,5** | 275 de 300, p = 2e-54 | 292 de 300, p = 2e-75 |

**Las tres predicciones se cumplen.** La cuenta acierta con un margen del 25 %.

**Pero no es exacta.** Con el precio medio queda clavada: la mitad de los mundos acaba por encima y la mitad por debajo (143 de 300). Con los otros dos, los parásitos dejan menos crías de lo calculado: solo pasan del número exacto 55 de 300 con el alto y 98 de 300 con el bajo.

| Crías que heredan (mediana) | 4.000 ticks | 8.000 | 16.000 | 24.000 |
|---|---|---|---|---|
| Alto | 4,4 | 3,7 | 3,3 | **3,1** |
| Medio | 6,4 | 6,2 | 6,1 | **6,0** |
| Bajo | 7,1 | 7,7 | 8,3 | **8,5** |

## Conclusión

**La cuenta dice, con bastante acierto, dónde se paran los parásitos.** El punto se mueve con el precio, y se mueve adonde toca. No fue suerte.

**Donde falla un poco, creo que hay dos razones distintas,** y ninguna está probada:

- Con el **precio bajo** seguían subiendo despacio. Puede que con más tiempo lleguen.
- Con el **precio alto** siguen bajando después de pasar el número. Quedan unos 60 parásitos y muchos vienen de fuera. Ahí no gana quien mejor se mantiene solo, que es lo que supone la cuenta.

**Lo que no prueba:** que valga con precios de otra forma, ni para parásitos de verdad.
