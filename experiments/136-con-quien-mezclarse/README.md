# 136: Si eres raro, ¿con quién conviene mezclarse?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Una familia de copias cae cuando crece, y si es variada aguanta mejor (134 y 135). Mezclarse da variedad. Pero mezclarse con hermanos casi iguales no cambia nada, y hacerlo con extraños trae trozos de programas ajenos que pueden no encajar. ¿Qué le conviene a un programa raro que empieza a crecer?

## Diseño

300 mundos nuevos (semillas 136001 a 136300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. De cada uno cojo **un programa**, elegido como en el 130. Empieza siendo uno de cada veinte, entre los demás programas de su población que se diferencian de él en más de 9 instrucciones. Los demás no se mezclan nunca. La familia del raro nace de una de estas tres maneras:

- **Sola:** no se mezcla nunca.
- **En familia:** una de cada diez crías se mezcla con otro de la familia.
- **Con cualquiera:** una de cada diez se mezcla con cualquier habitante del mundo.

La cría es siempre de la familia de su madre. Partidas de 2.000 ticks, seis de cada tipo, con mutación y sin el escalón en lo que cuesta vivir: **sin parásitos**, con parásitos de **8 crías** por víctima y con los **agresivos** (20).

**La medida:** qué parte del mundo tiene la familia a los 1.000 ticks, en la media de las partidas de cada mundo.

## Qué he visto antes de lanzar

Un prototipo de 6 mundos (136931 a 136936) con parásitos más flojos, de 3 crías, donde no se veía nada claro. De ahí pasé a los de 8 y 20. Y **un ensayo de 30** (136901 a 136930), que no se usan. A los 1.000 ticks:

| Parte del mundo que tiene la familia (media) | Sin parásitos | 8 crías | Agresivos |
|---|---|---|---|
| Sola | 13 % | 11 % | 10 % |
| En familia | 12 % | 10 % | 15 % |
| Con cualquiera | 10 % | **30 %** | **43 %** |
| Mundos en que cualquiera gana a sola | 13 de 30 | **25 de 30** | 28 de 30 |
| Mundos en que cualquiera gana a en familia | 9 de 30 | **25 de 30** | 25 de 30 |

## Criterio

**Validez:** hacen falta 240 mundos con alguna partida viva de cada tipo, sin parásitos y con los de 8 crías. **Control positivo:** en el 103, con parásitos agresivos, unos pocos que se mezclan con cualquiera se extendían más que un grupo igual que no lo hacía. Aquí tiene que volver a verse: con los agresivos, cualquiera gana a sola en la mayoría de los mundos, con p < 0,05.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **Con 8 crías, con cualquiera contra sola.** **Predigo** que gana con cualquiera en la mayoría.
2. **Con 8 crías, con cualquiera contra en familia.** **Predigo** que gana con cualquiera en la mayoría.
3. **¿Es por los parásitos?** Mundos en que la ventaja de la segunda prueba es mayor con parásitos que sin ellos. **Predigo** que la mayoría. En el ensayo, 28 de 30.

**Potencia:** con 240 mundos, 90 % en cada una si la proporción real es de 62 de cada 100.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | Con parásitos, al raro le conviene mezclarse, y con extraños |
| Sí | Sí | No se ve | Le conviene con extraños, y no puedo decir que sea por los parásitos |
| Sí | No se ve | Cualquiera | Le conviene mezclarse, y no veo que importe con quién |
| No se ve | Cualquiera | Cualquiera | No veo que mezclarse le sirva |

**Secundarias, sin umbral:** en familia contra sola, lo mismo con los agresivos y sin parásitos, en cuántas partidas crece y en cuántas desaparece, y a los 250, 500 y 2.000 ticks.

## Límites conocidos

- **Con cualquiera casi siempre es con extraños,** porque son 19 de cada 20 al empezar. Si la familia crece, cada vez lo es menos.
- Mezclarse con extraños también trae sus trozos buenos, no solo variedad. La comparación sin parásitos lo tiene en cuenta en parte.
- La familia se cuenta por la línea materna. Tras muchas mezclas, puede quedar poco del programa original.
- Al empezar, la familia son copias idénticas. Una familia ya variada quizá sí ganaría algo mezclándose dentro.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 136001 136300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/136-con-quien-mezclarse/run.ts
node experiments/136-con-quien-mezclarse/analyze.ts
```

## Resultados

Ejecutado la mañana del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 299 mundos; pedía 240. **Control positivo:** con parásitos agresivos, mezclarse con cualquiera gana a no mezclarse en 258 de 281 mundos, p = 2e-51.

1. **Con cualquiera contra sola,** con parásitos de 8 crías: gana con cualquiera en 241 de 290 mundos, p = 1e-31. Predicción cumplida.
2. **Con cualquiera contra en familia:** gana con cualquiera en 250 de 289, p = 8e-39. Predicción cumplida.
3. **¿Es por los parásitos? Sí.** Esa ventaja es mayor con ellos que sin ellos en 269 de 295, p = 5e-52. Predicción cumplida.

| Parte del mundo a los 1.000 ticks (media) | Sin parásitos | 8 crías | Agresivos |
|---|---|---|---|
| Sola | 13 % | 14 % | 12 % |
| En familia | 13 % | 15 % | 16 % |
| Con cualquiera | 10 % | **38 %** | **43 %** |

**Sin parásitos es al revés:** mezclarse con cualquiera gana a no mezclarse solo en 92 de 291 mundos, y a hacerlo en familia en 100 de 292.

**En familia acaba sirviendo de algo, pero tarde.** Con 8 crías gana a no mezclarse en 146 de 290 mundos a los 1.000 ticks, y en 175 de 287 a los 2.000. Puede ser que la familia necesite tiempo para tener diferencias que mezclar. Es una secundaria, sin umbral fijado.

## Conclusión

**Con parásitos, a un programa raro que crece le conviene mezclarse, y con extraños.** Mezclar copias con copias no cambia nada. Los extraños traen trozos distintos que además ya funcionan en alguien (132).

**Sin parásitos, los extraños estorban.** El mismo trozo ajeno que hace distinto a un hijo a veces lo estropea.

**Lo que no prueba:**

- Que lo que ayuda sea solo la variedad. Los extraños también traen trozos buenos.
- Que siga siendo «la familia» del principio. Se cuenta por la línea materna, y tras muchas mezclas puede quedar poco del programa original.
