# 109: ¿Basta con mezclarse de vez en cuando?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos que copian de cerca, mezclarse en todas las crías compensa (102). Pero tiene un coste, y ese coste baja mucho si solo se mezcla una de cada diez (099). ¿Basta esa dosis para protegerse?

## Antecedentes

- El 102 y el 105, de donde vienen los parásitos, y el 099, sobre el coste de cada dosis.
- El 064 y el 099, sin parásitos: mezclar una de cada diez empató una vez con un solo padre y perdió otra.
- Muchos seres vivos alternan: se reproducen casi siempre solos y de vez en cuando con pareja. No he buscado trabajos que midan cuánto hace falta.

## Diseño

300 mundos nuevos (semillas 109001 a 109300), adaptados durante 65.000 ticks. Dos mitades empiezan con programas idénticos y comparten un mundo lleno durante 10.000 ticks, con mutación y con los parásitos del 102, que evolucionan. Quien se mezcla lo hace con un vivo de su mitad.

Tres enfrentamientos, dos partidas de cada uno por mundo:

- **Una de cada diez contra nunca.**
- **Siempre contra una de cada diez.**
- **Siempre contra nunca:** el del 102, como control.

Una partida en la que mueren todos no cuenta.

**Nuevo en el simulador:** `oddMixRate`, apagado por defecto y con test, para que cada mitad se mezcle a su ritmo.

## Qué he visto antes de lanzar

30 mundos de ensayo (109901 a 109930), que no se usan:

| | Gana la primera | Gana la segunda |
|---|---|---|
| Una de cada diez contra nunca | 22 | 2 |
| Siempre contra una de cada diez | 13 | 14 |
| Siempre contra nunca | 15 | 8 |

El resto son empates o mundos vacíos. Solo he probado esta dosis.

## Criterio

**Validez:** hacen falta 240 mundos con resultado en los tres casos. **Control positivo:** se repite el 102. Siempre gana a nunca en más de la mitad de los mundos, con p < 0,05.

Dos pruebas principales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Protege mezclarse una de cada diez veces?** Mundos en que gana a no mezclarse nunca. **Predigo** que la mayoría (binomial bilateral).
2. **¿Es tan buena como mezclarse siempre?** Mundos en que gana la que se mezcla siempre. **Predigo** que no hay diferencia grande: prueba de equivalencia, margen de 0,15.

**Potencia,** con 250 mundos decididos: la primera ve una proporción real de 62 de cada 100 el 93 % de las veces. La equivalencia sale el 99 % si no hay diferencia y el 83 % si la proporción real es de 56 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sin diferencia grande | Basta con mezclarse de vez en cuando |
| Sí | Gana siempre | Una dosis pequeña protege, y más protege más |
| Sí | Gana una de cada diez | Lo mejor es mezclarse poco: casi toda la protección con poco coste |
| No | Cualquiera | Esa dosis no basta para protegerse |

Para la 2, si la equivalencia no sale, miro la binomial. Si tampoco sale, quedará sin decidir. Si salen las dos, hay una diferencia y no es grande.

**Secundarias, sin umbral:** si contra nunca le va mejor a una de cada diez o a siempre, partidas vacías y muertes por parásito en cada mitad.

## Límites conocidos

- Los mismos del 102: parásitos muy agresivos, con una configuración que elegí entre 12.
- Una sola dosis intermedia. No busca la mejor.
- Cuando una mitad se mezcla siempre, cambia los parásitos que sufre la otra. Un empate entre las dos no dice qué pasaría si cada una viviera sola.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 109001 109300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/109-de-vez-en-cuando/run.ts
node experiments/109-de-vez-en-cuando/analyze.ts
```

## Resultados

Ejecutado la mañana del 2026-12-30 en GitHub Actions, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Cuentan 296 mundos; pedía 240. **Control positivo:** se repite el 102. Siempre gana a nunca en 184 de 267 mundos, p = 6e-10.

1. **¿Protege mezclarse una de cada diez veces? Sí.** Gana a no mezclarse nunca en 217 de 260 mundos, p = 4e-29. Predicción cumplida.
2. **¿Es tan buena como mezclarse siempre? No hay diferencia grande.** Siempre gana en 108 de 231 mundos. La equivalencia sale, p = 0,0002. Predicción cumplida.

| | Gana la primera | Partidas vacías, de 600 | Muertes por parásito en la primera y en la segunda |
|---|---|---|---|
| Una de cada diez contra nunca | 217 de 260 | 11 | 4.793.981 y 2.251.851 |
| Siempre contra una de cada diez | 108 de 231 | 8 | 930.646 y 2.448.341 |
| Siempre contra nunca | 184 de 267 | 10 | 1.017.493 y 2.872.999 |

**Secundaria:** contra quien no se mezcla nunca, a una de cada diez le va mejor que a siempre en 90 de 137 mundos.

## Conclusión

**Basta con mezclarse de vez en cuando.** Con parásitos que copian de cerca, hacerlo en una de cada diez crías gana a no hacerlo nunca, y queda más o menos a la par de hacerlo siempre.

**No protege igual.** Mezclarse siempre deja muchas menos muertes por parásito. Una de cada diez sufre más, y aun así compite igual de bien. Encaja con que cueste menos, como se vio sin parásitos en el 099, pero aquí no he medido ese coste.

**Lo que no prueba:**

- Que una de cada diez sea la mejor dosis. Es la única intermedia que he probado.
- Que baste con parásitos menos agresivos.

**Siguiente paso posible:** repetirlo con parásitos flojos, con los que mezclarse siempre perdía.
