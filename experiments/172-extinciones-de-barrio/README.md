# 172: ¿Acaban los parásitos de barrio con poblaciones enteras?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 171 se extinguieron muchas más poblaciones cuando los parásitos no salían del barrio, sobre todo si se mezclaban con el vecino. Pero lo vi después de mirar, sin haberlo previsto. **¿Se repite con mundos nuevos? ¿Y qué pasa si no se mezclan nunca?**

## Diseño

300 mundos nuevos (semillas 172001 a 172300), con las mismas poblaciones y parásitos que el 171. Duran 8.000 ticks, porque allí casi todas las extinciones llegaron antes. Cuatro partidas por mundo:

| | Parásitos de barrio (una casilla por tick) | Parásitos que caen en cualquier sitio |
|---|---|---|
| **No se mezclan nunca** | sí | – |
| **3 de cada 10 crías, con el vivo más cercano** | sí | – |
| **3 de cada 10 crías, con cualquiera** | sí | sí |

**La medida** es si la población se extingue. Aquí ninguna partida se descarta por extinguirse, que es justo lo que se mide.

## Qué he visto antes de lanzar

**En el 171,** de 170 mundos se extinguieron 37 poblaciones con el más cercano, 16 con cualquiera y 4 con cualquiera y parásitos que caen en cualquier sitio.

**Un ensayo de 20 mundos** (172901 a 172920), que no se usa, con la partida nueva de no mezclarse:

| | Extinguidas, de 20 |
|---|---|
| Nunca, parásitos de barrio | **6** |
| Con el más cercano, parásitos de barrio | 2 |
| Con cualquiera, parásitos de barrio | 0 |
| Con cualquiera, parásitos en cualquier sitio | 0 |

## Criterio

**Validez:** hacen falta 270 mundos con población al empezar. **Que se puede ver** un efecto así en estas condiciones lo muestra el 171; aquí no hay otro control.

Tres pruebas principales, bilaterales. En cada una miro los mundos donde se extingue solo una de las dos poblaciones, y pregunto si es casi siempre la misma. Umbral p < 0,0167 cada una:

1. **El más cercano contra cualquiera,** parásitos de barrio. **Predigo** que se extinguen más con el más cercano.
2. **Parásitos de barrio contra parásitos en cualquier sitio,** mezclándose con cualquiera. **Predigo** que se extinguen más con los de barrio.
3. **No mezclarse contra hacerlo con el más cercano,** parásitos de barrio. **Predigo** que se extinguen más sin mezclarse.

**Potencia:** si se repiten las proporciones del 171, más del 99 % para las dos primeras. Para la tercera solo tengo el ensayo, con 4 mundos contra 0; si fuera así, también más del 99 %.

Cada prueba se lee por su cuenta. Si salen las tres, mezclarse no solo quita muertes: también evita el final, y más cuanto más distinta es la pareja.

## Límites conocidos

- Toda la población se mezcla igual. No dice si a cada uno le conviene.
- No sé por qué los parásitos de barrio acaban con más poblaciones. Una posibilidad es que, al nacer pegados a la víctima, maten a toda la familia seguida.
- Una población que se extingue después de los 8.000 ticks cuenta como viva.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 172001 172300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/172-extinciones-de-barrio/run.ts
node experiments/172-extinciones-de-barrio/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 270.

| | Extinguidas, de 300 | Tick en que acaban, mediana |
|---|---|---|
| Nunca, parásitos de barrio | **157** | 1.024 |
| Con el más cercano, parásitos de barrio | **41** | 631 |
| Con cualquiera, parásitos de barrio | **13** | 639 |
| Con cualquiera, parásitos en cualquier sitio | **2** | 364 |

1. **El más cercano contra cualquiera: se extinguen más con el más cercano.** Solo esa en 29 mundos y solo la otra en 1, p = 6e-8. Predicción cumplida.
2. **De barrio contra cualquier sitio: se extinguen más con los de barrio.** 13 contra 2, p = 0,007. Predicción cumplida.
3. **No mezclarse contra hacerlo con el más cercano: se extinguen más sin mezclarse.** 122 contra 6, p = 3e-29. Predicción cumplida.

## Conclusión

**Con parásitos de barrio, mezclarse decide si la población sigue viva.** Sin mezclarse se extingue algo más de la mitad; con el vecino, una de cada siete; con cualquiera, una de cada veintitrés.

**Así que lo que vi en el 171 era real.** Una mezcla que protege menos no solo cuesta muertes: a veces cuesta la población entera, y suele pasar pronto.

**Lo que no prueba:**

- Por qué los parásitos de barrio son más peligrosos. Aquí solo veo que lo son.
- Cuántas poblaciones que no se mezclan se extinguirían con parásitos que caen en cualquier sitio. Esa partida no estaba.
